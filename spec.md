# Personal Money Management App Specification

## Overview

This document specifies a single-user, offline-first personal money management application. The app enables users to track expenses, income, account balances, budgets, and spending analytics without requiring network connectivity.

**Core Capabilities:**
- Quick expense entry with structured shorthand grammar
- Income tracking with recurring automation
- Multi-account management (cash, checking, savings, credit cards)
- Category-based budgeting with monthly limits
- Spending analytics and trends visualization

**Fundamental Constraints:**
- Single currency (chosen at setup, immutable)
- All data stored locally on device
- Zero network connectivity required
- No cloud sync, backup, or export functionality
- Single-user only (no sharing or collaboration)

---

## Data Model

This section defines the logical entities and their relationships. Implementation details are left to each technology stack.

### Account

Represents a financial account where money is held or owed.

**Attributes:**
- Name (text, user-defined)
- Type (one of: cash, debit-checking, savings, credit-card)
- Balance (numeric, two decimal places)
- Credit limit (numeric, two decimal places, credit cards only)
- Status (active or closed)

**Semantics:**
- Cash, debit-checking, and savings balances represent money held
- Credit card balance represents money owed
- Credit cards track both balance owed and credit limit
- Available credit = credit limit minus balance owed
- Closed accounts remain in historical data but don't appear in new transaction forms

### Transaction

Represents a single financial event.

**Attributes:**
- Amount (numeric, two decimal places, required)
- Date (date, required)
- Type (one of: expense, income, transfer)
- Note (text, optional)
- Merchant or source (text, optional)

**Relationships:**
- Expenses have one source account (where money came from)
- Income has one destination account (where money goes)
- Transfers have both from-account and to-account

**Constraints:**
- Amount must be greater than zero
- Date can be past, present, or future
- Future-dated transactions affect balance immediately

### Transaction Line Item

Represents a category allocation within a transaction. Enables splitting one transaction across multiple categories.

**Attributes:**
- Amount (numeric, two decimal places, required)
- Category (reference to Category entity, required)

**Relationships:**
- Belongs to exactly one Transaction

**Constraints:**
- Sum of all line items for a transaction must equal the transaction's total amount
- Non-split transactions have exactly one line item
- Split transactions have two or more line items

**Semantics:**
- Example: $60 transaction at Target with two line items: $40 Groceries + $20 Household
- Each line item counts toward its category's budget independently

### Category

Represents a classification for expenses or income.

**Attributes:**
- Name (text, required)
- Type (one of: expense, income)
- Icon or color identifier (visual marker for UI display)

**Lifecycle:**
- App ships with default categories (see Categories section)
- Users can create custom categories
- Users can rename, reorder, or delete categories
- Deletion requires reassigning all transactions using that category

### Budget Rule

Represents a monthly spending limit for a specific expense category.

**Attributes:**
- Category (reference to Category entity, required)
- Monthly limit amount (numeric, two decimal places, required)
- Month (year-month identifier, required)

**Constraints:**
- One budget rule per category per month
- Only applies to expense categories (not income)

**Semantics:**
- Budget period is always calendar month (1st to last day)
- No rollover between months
- Each month starts fresh at $0 spent

### Recurring Rule

Represents a template for automatically creating transactions on a schedule.

**Attributes:**
- Amount (numeric, two decimal places, required)
- Account (reference to Account entity, required)
- Category (reference to Category entity, required)
- Merchant or source (text, optional)
- Frequency (one of: weekly, bi-weekly, monthly)
- Day of recurrence (numeric, 1-31 for monthly, 1-7 for weekly)
- Start date (date, required)
- End date (date, optional)
- Status (active or paused)
- Last processed date (date, system-managed, optional)

**Behavior:**
- App automatically creates transactions on specified dates
- If app wasn't opened on the scheduled date, creates all missed entries on next launch
- Paused rules don't generate transactions until they're turned back on

**Constraints:**
- For monthly recurrence on day 31, if month has fewer days, create on last day of month
- For February 29 in non-leap year, create on February 28

---

## Features

### Quick Expense Recording

Enables rapid entry of expenses through manual form or structured shorthand grammar.

#### Manual Entry Form

**Required Fields:**
- Amount (numeric input, prominently placed at top of form)
- Account (dropdown, defaults to most recently used)
- Category (dropdown, defaults to most frequently used)
- Date (date picker, defaults to today)

**Optional Fields:**
- Note (free text, single line)
- Merchant (text input with autocomplete from transaction history)

**Behavior:**
- Form must be reachable in one tap from anywhere in the app
- After saving, form clears and resets to defaults for next entry
- Validation errors appear inline before submission

#### Structured Shorthand Grammar

Allows users to type a single line of text that the app parses into transaction fields.

**Exact Patterns:**

| Pattern | Example Input | Parsed Output |
|---------|---------------|---------------|
| `[amount] [category-keyword]` | `$45 groceries` | amount: 45, category: Groceries, account: default |
| `[amount] [category-keyword] at [merchant]` | `$45 groceries at Walmart` | amount: 45, category: Groceries, merchant: Walmart, account: default |
| `[amount] [merchant]` | `$15 uber` | amount: 15, merchant: Uber, category: inferred from merchant history, account: default |
| `[category-keyword] [amount]` | `coffee 5.50` | amount: 5.50, category: Dining Out, account: default |
| `[category-keyword] [amount] from [account-name]` | `rent 1200 from checking` | amount: 1200, category: Housing, account: Checking |

**Parsing Rules:**
- Extract numeric amount (with or without currency symbol like $, €, £)
- Match known category keywords against user's category list (case-insensitive)
  - Examples: "groceries" → Groceries, "uber" → Transport, "coffee" → Dining Out, "rent" → Housing
- Match known merchant names from user's transaction history (case-insensitive)
- For `[amount] [merchant]` pattern: if merchant has no history match, leave merchant populated and require user to choose category on confirmation screen before save
- Match known account names if mentioned (case-insensitive)
- Any unrecognized text goes into note field
- Always show confirmation screen with pre-filled fields before saving
- User can correct any field on confirmation screen before final save

**Category Keyword Matching:**
- Default keywords ship with app (groceries, transport, dining, coffee, rent, utilities, etc.)
- User-created categories use their full name as keyword
- Partial matches allowed (e.g., "groc" matches "Groceries")
- If multiple categories match, pick most frequently used
- If multiple categories have equal usage frequency, pick the first match alphabetically

#### Split Entry

Allows dividing a single transaction into multiple category allocations.

**Behavior:**
- After parsing shorthand or filling manual form, user can tap "split" button
- Interface shows transaction total at top (locked, cannot change)
- User adds line items, each with: amount, category
- Running total displays as line items are added
- Cannot save until line items sum exactly to transaction total
- Each line item counts toward its category's budget independently

**Example:**
- Transaction: $60 at Target
- Line item 1: $40, Groceries
- Line item 2: $20, Household
- Result: One transaction with two line items, affects two category budgets

#### External App Text Input

Allows receiving text from other applications to pre-fill the shorthand parser.

**Capability:**
- App registers to receive plain text from other applications
- When text is shared to this app, app opens with shorthand parser pre-filled with received text
- Same parsing and confirmation flow as manual shorthand entry
- User can edit parsed fields before saving

**Example Flow:**
1. User copies "$45 groceries at Walmart" from messaging app
2. User shares text to money management app
3. App opens with confirmation screen showing: amount: 45, category: Groceries, merchant: Walmart
4. User taps save or edits fields first

---

### Income Management

Tracks money coming into accounts.

#### Manual Income Entry

**Required Fields:**
- Amount (numeric input)
- Destination account (dropdown, where money goes)
- Category (dropdown, from income categories)
- Date (date picker, defaults to today)

**Optional Fields:**
- Source (text, e.g., "Employer Inc.", "Client Name")
- Note (free text)

**Default Income Categories:**
- Salary
- Freelance
- Gift
- Refund
- Investment
- Other

**Behavior:**
- Saving income transaction increases destination account balance
- Income appears in analytics as positive inflow
- Income does NOT count toward expense budgets

#### Recurring Income

Automates regular income entries like paychecks.

**Configuration:**
- Amount (numeric)
- Destination account (dropdown)
- Category (dropdown, income categories only)
- Source (text, optional)
- Frequency (one of: weekly, bi-weekly, monthly)
- Day of recurrence (numeric, 1-31 for monthly, 1-7 for weekly, where 1=Monday)
- Start date (date picker)
- End date (date picker, optional, leave blank for indefinite)

**Auto-Creation Behavior:**
- App checks recurring rules on every launch
- Creates income transaction automatically on specified date
- If app wasn't opened on the scheduled date, creates ALL missed entries on next launch
- Track last processed date per recurring rule; only create entries after that date
- Update rule's last processed date only after successful transaction creation
- Shows summary notification of what was auto-created (e.g., "Created 2 recurring income entries: Salary $3000 on Jan 31, Salary $3000 on Feb 28")

**Editing:**
- User can edit recurring rule at any time
- Changes apply to future instances only (past transactions remain unchanged)

**Pausing:**
- User can mark recurring rule as paused
- Paused rules don't generate transactions
- Turning it back on resumes from current date (does NOT back-create transactions for paused period)

---

### Recurring Expenses

Automates regular expense entries like rent, subscriptions, utilities.

**Configuration:**
- Amount (numeric)
- Source account (dropdown, where money comes from)
- Category (dropdown, expense categories only)
- Merchant (text, optional)
- Frequency (one of: weekly, bi-weekly, monthly)
- Day of recurrence (numeric, 1-31 for monthly, 1-7 for weekly)
- Start date (date picker)
- End date (date picker, optional)

**Auto-Creation Behavior:**
- Same as recurring income: checks on launch, creates missed entries, shows summary

**Editing Semantics:**
- When user edits a transaction that was created from a recurring rule, prompt appears:
  - Option 1: "Edit this instance only"
  - Option 2: "Edit this and all future instances"
- "This instance only" detaches the transaction from recurring rule (becomes one-off transaction)
- "This and all future" modifies the recurring rule going forward, leaves past transactions unchanged

**Pausing:**
- Same as recurring income: pause without deleting, turn back on from current date

**Impossible Dates:**
- If rule is "31st of every month" and month has 30 days, create on day 30
- If rule is "29th of every month" and month is February in non-leap year, create on February 28

---

### Account Management

Manages financial accounts and transfers between them.

#### CRUD Operations

**Create Account:**
- Name (text, required)
- Type (dropdown: cash, debit-checking, savings, credit-card)
- Opening balance (numeric, required)
- Credit limit (numeric, required for credit cards only)

**Opening Balance Semantics:**
- Opening balance is initial state, NOT an income transaction
- Does NOT appear in income analytics
- Does NOT count toward income categories
- Simply sets the starting balance for the account

**Read Account:**
- View list of all active accounts
- View details for individual account (name, type, balance, transaction history)

**Update Account:**
- Edit name, credit limit (credit cards only)
- Cannot change account type after creation
- Cannot directly edit balance (balance changes only through transactions)

**Delete Account:**
- Mark account as closed (not hard delete)
- Closed accounts remain in historical data
- Closed accounts don't appear in dropdowns for new transactions
- Cannot close account if it would leave user with zero active accounts

#### Account Types

**Cash:**
- Balance represents physical cash held
- No credit limit

**Debit-Checking:**
- Balance represents money in checking account
- No credit limit
- Can go negative (overdraft) but app warns user

**Savings:**
- Balance represents money in savings account
- No credit limit

**Credit Card:**
- Balance represents money owed to credit card company
- Credit limit represents maximum borrowing capacity
- Available credit = credit limit minus balance owed
- Display shows: balance owed, credit limit, available credit

#### Account Dashboard

**Display for Each Account:**
- Name
- Type
- Balance (for cash/debit/savings) or balance owed (for credit cards)
- Credit limit and available credit (credit cards only)

**Interaction:**
- Tap account to view transaction history filtered to that account
- Swipe or long-press to access edit/close options

#### Transfers Between Accounts

Represents moving money from one account to another.

**Attributes:**
- From-account (dropdown, required)
- To-account (dropdown, required, cannot be same as from-account)
- Amount (numeric, required)
- Date (date picker, defaults to today)
- Note (text, optional)

**Behavior:**
- Debits from-account by amount
- Credits to-account by amount
- Net effect on total net worth is zero

**Critical Semantics:**
- Transfers do NOT appear in spending analytics
- Transfers do NOT count toward category budgets
- Transfers do NOT appear in expense or income totals

**Credit Card Payment Example:**
- User pays credit card bill from checking account
- This is a transfer: from-account = Checking, to-account = Credit Card
- Checking balance decreases by payment amount
- Credit card balance owed decreases by payment amount
- This is NOT an expense (the expense was already recorded when card was swiped)
- Prevents double-counting

#### Net Worth Calculation

**Formula:**
```
Net Worth = (Cash + Debit-Checking + Savings) - (Credit Card Balances Owed)
```

**Display:**
- Show total net worth prominently on dashboard
- Update in real-time as transactions are added

---

### Categories

Organizes transactions into meaningful groups for budgeting and analytics.

#### Default Expense Categories

App ships with these categories pre-configured:
- Housing (rent, mortgage, property tax)
- Groceries (food shopping)
- Transport (gas, public transit, car maintenance)
- Dining Out (restaurants, coffee shops)
- Entertainment (movies, concerts, hobbies)
- Health (medical, pharmacy, fitness)
- Utilities (electricity, water, internet, phone)
- Shopping (clothing, electronics, general retail)
- Education (tuition, books, courses)
- Subscriptions (streaming services, memberships)
- Other (miscellaneous expenses)

#### Default Income Categories

- Salary (regular employment income)
- Freelance (contract or gig work)
- Gift (money received as gift)
- Refund (returns, reimbursements)
- Investment (dividends, interest, capital gains)
- Other (miscellaneous income)

#### User Operations

**Create Category:**
- Name (text, required, must be unique)
- Type (expense or income)
- Icon or color identifier (visual marker)

**Rename Category:**
- Edit name of existing category
- All transactions using this category automatically reflect new name

**Delete Category:**
- Only allowed if no transactions use this category
- If transactions exist, user must first reassign all transactions to different category
- App shows count of affected transactions before deletion
- Reassignment interface: "Move all [count] transactions from [old category] to [new category]"

**Reorder Categories:**
- User can drag categories to preferred order
- Order persists and affects dropdown display order

**Icon/Color Assignment:**
- Each category has visual identifier (icon or color)
- Helps with quick recognition in transaction lists and charts

---

### Budgeting

Enables setting monthly spending limits per expense category.

#### Setting Budget Limits

**Configuration:**
- Select expense category (dropdown)
- Set monthly limit amount (numeric)
- Budget applies to current calendar month and all future months until changed

**Constraints:**
- One budget per category (cannot have multiple budgets for same category in same month)
- Only expense categories can have budgets (income categories cannot)
- Budget amount must be greater than zero

#### Budget View

**Per-Category Display:**
- Category name and icon
- Amount spent this month (sum of all expense line items in this category for current calendar month)
- Budget limit
- Remaining amount (limit minus spent)
- Progress percentage (spent divided by limit, times 100)

**Visual Indicators:**
- Normal state (0-79% spent): default appearance
- Warning state (80-99% spent): visual indicator (e.g., yellow color, warning icon)
- Over-budget state (≥100% spent): visual indicator (e.g., red color, alert icon)

**Categories Without Budget:**
- Show in separate "Unbudgeted Spending" section
- Display total spent in categories without budget limits
- No visual indicators (informational only)

**Categories With Budget But $0 Spent:**
- Show as $0 / $[limit]
- Progress bar empty
- Remaining = full budget amount

#### Over-Budget Behavior

**When Recording Expense:**
- If expense would cause category to exceed budget, show warning message
- Warning displays: "This expense will put [category] over budget by $[amount]. Continue?"
- User can choose to save anyway or cancel
- App does NOT block over-budget expenses

**In Budget View:**
- Over-budget categories marked with visual indicator
- Show overage amount (e.g., "Over by $45")
- Sort over-budget categories to top of list

#### Budget Period

**Calendar Month:**
- Budget period is always 1st to last day of calendar month
- January 1-31, February 1-28/29, etc.

**No Rollover:**
- Unused budget does NOT carry over to next month
- Each month starts fresh at $0 spent
- If user spent $80 of $100 budget in January, February starts at $0 spent (not $20 carried over)

**Mid-Month Budget Changes:**
- User can change budget limit at any time
- New limit applies immediately to current month
- Spent amount remains unchanged (only limit changes)

---

### Analytics

Provides insights into spending patterns, income trends, and account activity. All computations happen locally from stored transactions.

#### Spending by Category

**Visualization:**
- Bar chart or pie chart showing total spending per category
- Categories sorted by amount (highest to lowest)
- Each category shows: name, total amount, percentage of total spending

**Time Period Selector:**
- This month (current calendar month to date)
- Last month (previous calendar month, full month)
- Last 3 months (rolling 3-month window)
- Last 6 months (rolling 6-month window)
- Last 12 months (rolling 12-month window)
- Custom range (user picks start and end date)

**Filters:**
- Only counts expenses (NOT income or transfers)
- Only counts transaction line items (respects split transactions)
- Excludes transfers between accounts

#### Income vs Expenses

**Visualization:**
- Monthly bar chart with two bars per month: total income, total expenses
- X-axis: months
- Y-axis: amount
- Show net (income minus expenses) for each month as text label or separate line

**Visual Indicators:**
- Positive net (income > expenses): green or positive indicator
- Negative net (expenses > income): red or negative indicator
- Zero net: neutral indicator

**Time Range:**
- Last 12 months by default
- User can select custom range

#### Spending Trends

**Visualization:**
- Line chart showing total spending over time
- X-axis: time periods (weeks or months)
- Y-axis: total spending amount

**Granularity Options:**
- Weekly (rolling 12 weeks)
- Monthly (rolling 12 months)

**Comparison:**
- Show current period vs previous period
- Example: "This month: $1,200. Last month: $1,050. Up 14%"
- Trend direction indicator: up arrow (increasing), down arrow (decreasing), horizontal (stable)

**Trend Calculation:**
- Stable: within 5% of previous period
- Increasing: more than 5% higher than previous period
- Decreasing: more than 5% lower than previous period

#### Per-Account Breakdown

**Account Selection:**
- User selects one account from dropdown
- View shows all transactions for that account

**Transaction History:**
- Chronological list, newest first
- Each entry shows: date, amount, category, merchant/note, transaction type

**Filters:**
- Date range (custom start and end date)
- Category (multi-select)
- Transaction type (expense, income, transfer)

**Summary Metrics:**
- Total inflows (income + transfers in)
- Total outflows (expenses + transfers out)
- Net change (inflows minus outflows)
- Starting balance (at beginning of selected date range)
- Ending balance (at end of selected date range)

**Balance Over Time Chart:**
- Line chart showing account balance over selected date range
- X-axis: dates
- Y-axis: balance amount
- Plots balance after each transaction chronologically

---

## Data & Storage

### Fully Offline Operation

**Zero Network Requirement:**
- App must function with airplane mode enabled
- No API calls, no server communication, no cloud services
- All features work without internet connectivity

**Device-Local Storage:**
- All data stored on device only
- No remote backup, no cloud sync
- Data loss if device is lost or reset (accepted risk)

### Transactional Integrity

**Atomic Operations:**
- Balance update and transaction record must succeed together or fail together
- If transaction save fails, balance must not change
- If balance update fails, transaction must not be saved

**Transaction Modification:**
- Editing transaction amount: adjust account balance by difference
  - Example: Transaction was $50, edited to $60, account balance decreases by additional $10
- Deleting transaction: reverse its effect on account balance
  - Example: Delete $50 expense, account balance increases by $50
- Editing transaction account: reverse effect on old account, apply to new account

**Split Transaction Integrity:**
- Line items must sum to transaction total before save is allowed
- Cannot save partial split (all line items required)

### Date Handling

**Future-Dated Transactions:**
- Allowed (user can create transaction dated in future)
- Affect balance immediately (not held in pending state)
- Example: User creates rent transaction for next month today, balance decreases today

**Backdated Transactions:**
- Allowed (user can create transaction dated in past)
- Affect balance immediately
- Recalculate budget for affected month
- Example: User remembers expense from last week, adds it today, last week's budget totals update

**Time Zones:**
- All dates use local device time
- No timezone conversion or handling
- Date is stored as year-month-day only (no time component)

### Numeric Precision

**Amount Storage:**
- Support up to 999,999,999.99 (nine digits before decimal, two after)
- Always two decimal places
- No rounding errors in calculations

**Currency Display:**
- Derive symbol position and decimal separator from currency choice
- Examples:
  - USD: $1,000.00 (symbol before, comma thousands separator, period decimal)
  - EUR: 1.000,00 € (symbol after, period thousands separator, comma decimal)
  - GBP: £1,000.00 (symbol before, comma thousands separator, period decimal)

---

## Initial Setup Wizard

On first launch, guide user through essential configuration.

### Step 1: Choose Currency

**Prompt:**
- "Select your currency. This cannot be changed later."

**Options:**
- Dropdown or searchable list of common currencies (USD, EUR, GBP, CAD, AUD, JPY, etc.)
- Display currency code and symbol (e.g., "USD - $", "EUR - €")

**Constraint:**
- Once selected and setup is complete, currency cannot be changed
- All amounts in app will use this currency

### Step 2: Create First Account

**Prompt:**
- "Create your first account to start tracking money."

**Required Fields:**
- Name (text, e.g., "Main Checking")
- Type (dropdown: cash, debit-checking, savings, credit-card)
- Opening balance (numeric, can be zero)
- Credit limit (numeric, only if type is credit-card)

**Validation:**
- Must create at least one account to proceed

### Step 3: Optional Recurring Income Setup

**Prompt:**
- "Do you have regular income like a paycheck? Set it up now or skip."

**Options:**
- "Set up recurring income" (goes to recurring income form)
- "Skip for now" (proceeds to app)

**If User Chooses Setup:**
- Show recurring income form (see Recurring Income section)
- After saving, ask "Add another recurring income?" or "Done"

### Completion

After setup wizard completes:
- User lands on dashboard
- App is ready for normal use
- Setup wizard never shows again (no reset option)

---

## UI Guidelines

These guidelines describe structural requirements, not visual design.

### Primary Navigation

**Five Main Sections:**
1. **Dashboard/Home**: Overview of financial state
2. **Transactions**: Full chronological list of all transactions
3. **Add**: Quick entry form (MOST PROMINENT, easiest to reach)
4. **Budgets**: Budget view and management
5. **Analytics**: Charts and insights

**Navigation Pattern:**
- Persistent navigation (always visible, e.g., bottom bar or side menu)
- "Add" button must be most prominent (larger, centered, or highlighted)
- One tap from anywhere to reach Add screen

### Dashboard

**At-a-Glance Display:**
- Total net worth (large, prominent)
- Account balances summary (list of accounts with current balances)
- Budget alerts (categories approaching or over limit)
- Last 5 transactions (chronological, newest first)
- Quick-add button (duplicate of primary navigation Add button)

**Budget Alerts:**
- Show categories at 80% or more of budget
- Display: category name, spent/limit, visual indicator
- Tap alert to go to budget detail view

**Account Summary:**
- Each account shows: name, type icon, balance
- Credit cards show: balance owed, available credit
- Tap account to view transaction history for that account

### Transaction List

**Display:**
- Chronological order, newest first
- Each entry shows:
  - Date (formatted as "Mon, Jan 15" or similar)
  - Amount (with currency symbol)
  - Category icon and color
  - Merchant or note (truncated if long)
  - Account name (small, secondary text)

**Filters:**
- Date range (this month, last month, last 3 months, custom)
- Category (multi-select checkboxes)
- Account (multi-select checkboxes)
- Transaction type (expense, income, transfer)

**Search:**
- Text input searches: merchant name, note text
- Numeric input searches: exact amount or range
- Results update as user types

**Interaction:**
- Tap transaction to view details
- Swipe or long-press to access edit/delete options

### Add Screen

**Tabs or Segmented Control:**
- Expense (default)
- Income
- Transfer

**Expense Tab:**
- Shows manual entry form (see Quick Expense Recording section)
- Shorthand input field at top (optional, if user prefers typing)
- Split button (to divide into multiple categories)

**Income Tab:**
- Shows manual income entry form (see Income Management section)

**Transfer Tab:**
- Shows transfer form (see Account Management section)

**Behavior:**
- After saving, form clears and stays on Add screen (ready for next entry)
- "Save and close" button returns to previous screen
- "Save and add another" button clears form but stays on Add screen

---

## Edge Cases

### Negative Balances

**Cash, Debit-Checking, Savings:**
- If expense would take balance below zero, show warning: "This will overdraw your account. Balance will be -$[amount]. Continue?"
- User can choose to save anyway or cancel
- App does NOT block negative balances

**Credit Cards:**
- If expense would exceed credit limit, show warning: "This will exceed your credit limit by $[amount]. Continue?"
- User can choose to save anyway or cancel
- App does NOT block over-limit charges

### Recurring Catch-Up on Launch

**Behavior:**
- On every app launch, check all active recurring rules
- For each rule, calculate which transactions should have been created since last launch
- Create all missed transactions automatically
- Track last processed date per recurring rule; only create entries after that date
- Update rule's last processed date only after successful transaction creation
- Show summary notification: "Created [count] recurring transactions: [list]"

**Example:**
- User has monthly rent recurring rule for 1st of month
- User doesn't open app for 3 months
- On next launch, app creates 3 rent transactions (one for each missed month)
- Notification: "Created 3 recurring transactions: Rent $1,200 on Jan 1, Rent $1,200 on Feb 1, Rent $1,200 on Mar 1"

### Category Deletion

**If Category Has Transactions:**
- Show warning: "[Category] is used by [count] transactions. Choose a replacement category."
- Display dropdown of other categories (same type: expense or income)
- User selects replacement category
- App reassigns all transactions from old category to new category
- Then deletes old category

**If Category Has No Transactions:**
- Show confirmation: "Delete [category]? This cannot be undone."
- User confirms or cancels
- If confirmed, category is deleted immediately

**If Category Has Active Budget:**
- Show warning: "[Category] has a budget set. Deleting will remove the budget. Continue?"
- User confirms or cancels
- If confirmed, budget is deleted along with category

### Account Closure

**Behavior:**
- Mark account as closed (status = closed)
- Closed accounts remain in database (historical data preserved)
- Closed accounts don't appear in dropdowns for new transactions
- Closed accounts still appear in transaction history and analytics (for past transactions)

**Reopening:**
- No reopen functionality (closure is permanent)
- User can create new account with same name if desired

### Date and Time

**Local Device Time:**
- All dates use local device time
- No timezone conversion
- Date stored as year-month-day only (no time component)

**Daylight Saving Time:**
- Not applicable (no time component stored)

### Large Amounts

**Maximum:**
- 999,999,999.99 (nine digits before decimal, two after)
- Validation error if user enters larger amount

**Display:**
- Use thousands separators for readability (e.g., $1,000,000.00)

### Zero-Amount Transactions

**Validation:**
- Amount must be greater than zero
- If user enters 0 or leaves amount blank, show error: "Amount must be greater than zero"
- Cannot save transaction until valid amount is entered

### Duplicate Account Names

**Allowed:**
- User can create multiple accounts with same name (e.g., two accounts named "Savings")
- App does NOT enforce unique names
- User's responsibility to differentiate (e.g., "Savings - Bank A", "Savings - Bank B")

### Currency Display

**Formatting:**
- Derive from currency choice during setup
- Examples:
  - USD: $1,234.56
  - EUR: 1.234,56 €
  - GBP: £1,234.56
  - JPY: ¥1,235 (no decimal places)

**Consistency:**
- All amounts throughout app use same currency format
- No currency conversion (single currency only)

---

## Out of Scope

The following features are explicitly excluded from this specification. Do NOT implement or hint at future support.

1. **Multi-user or family sharing**: Single-user only, no collaboration
2. **Cloud sync or remote backup**: All data local, no network storage
3. **Data export** (CSV, PDF, etc.): No export functionality
4. **Local backup/restore**: No backup mechanism, data loss if device lost
5. **Multi-currency support**: Single currency chosen at setup
6. **Bank API integrations** (Plaid, Yodlee, etc.): No automatic transaction import
7. **Receipt scanning or OCR**: No image processing
8. **Push notifications**: In-app notifications only
9. **Tags** (beyond categories): Categories are the only classification
10. **Split transactions across accounts**: Split is category-only, single account per transaction
11. **Financial goals or savings targets**: No goal tracking
12. **Debt payoff planning**: No debt management features
13. **Investment tracking**: No portfolio management
14. **Tax reporting**: No tax-related features
15. **Undo/redo**: No action history or undo stack
16. **File or image attachments to transactions**: Text-only notes
17. **Reports or PDF generation**: Analytics are in-app only
18. **Budget rollover between months**: Each month starts fresh
19. **Full-text search across all data**: Search limited to merchant/note in transaction list
20. **Category merging**: Can delete and reassign, but no merge operation
21. **Recurring rules with custom intervals**: Only weekly, bi-weekly, monthly supported
22. **Forecasting or projections**: Historical data only, no predictions
23. **Shared expenses or bill splitting**: Single-user, no collaboration
24. **Geolocation or location-based features**: No GPS or location tracking
25. **Widgets or home screen shortcuts**: In-app only
26. **Dark mode or theme customization**: Implementation choice, not specified
27. **Accessibility features**: Implementation choice, not specified
28. **Localization or multiple languages**: Implementation choice, not specified
29. **Password protection or biometric lock**: Implementation choice, not specified
30. **Data encryption**: Implementation choice, not specified

---

## Implementation Notes

This specification is technology-agnostic. Implementers should:

- Choose appropriate data storage mechanism for their platform
- Design UI according to platform conventions and best practices
- Handle numeric precision according to platform capabilities
- Implement date formatting according to platform and locale
- Choose appropriate chart libraries for analytics visualization
- Implement form validation according to platform patterns
- Handle keyboard input and autocomplete according to platform
- Implement navigation patterns according to platform conventions

The specification defines WHAT the app does, not HOW to build it. All implementation details are left to the developer's discretion within their chosen technology stack.
