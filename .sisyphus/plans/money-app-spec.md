# Money Management App — Product Specification

## TL;DR

> **Quick Summary**: Write a comprehensive, technology-agnostic product specification for a single-user, offline-first personal money management app. The spec will serve as the blueprint for 6 separate implementations across different tech stacks.
> 
> **Deliverables**:
> - `spec.md` at project root — complete product specification
> 
> **Estimated Effort**: Short
> **Parallel Execution**: NO — single task
> **Critical Path**: Task 1 (only task)

---

## Context

### Original Request
User wants to build a personal money management app and implement it in 6 different technology stacks (Swift+Kotlin native, React Native, Flutter, Capacitor, Fulcro React Native, Fulcro Capacitor). Before building, they need a single technology-agnostic specification that all implementations will follow.

### Interview Summary
**Key Discussions**:
- Single user, offline-first, no sync, no export, no backup
- Quick expense entry including structured shorthand parsing and share from other apps
- Income management with auto-created recurring entries
- Accounts with credit card limit tracking
- Monthly budgets per category (no rollover)
- Analytics: spending by category, income vs expenses, trends, per-account
- Split transactions allowed (one purchase → multiple category line items)
- Credit card payments are transfers, not expenses
- In-app warnings only, no push notifications
- Single currency, feature parity across stacks (not identical data model)

### Metis Review
**Identified Gaps** (all addressed):
- NLP terminology → renamed to "structured shorthand grammar" to prevent ML interpretation
- Credit card payment semantics → resolved as Transfer
- Split transactions → included
- Budget rollover → excluded (fresh each month)
- Data model consistency → feature parity only
- Backup/restore → explicitly out of scope
- Push notifications → explicitly out of scope
- Recurring edit semantics → this instance or all future
- Impossible dates (Feb 29) → last day of month fallback
- Opening balance → initial state, not income
- Out-of-scope list expanded to ≥15 items

---

## Work Objectives

### Core Objective
Produce a single `spec.md` file at the project root that fully specifies the money management app — features, data relationships, UI structure, edge cases, and explicit exclusions — without referencing any technology.

### Concrete Deliverables
- `spec.md` — complete product specification document

### Definition of Done
- [ ] `spec.md` exists at project root with >200 lines of substantive content
- [ ] All required sections present (data model, features, edge cases, out-of-scope)
- [ ] Zero references to any specific technology, framework, or programming language
- [ ] Out-of-scope section has ≥15 explicitly excluded items
- [ ] Every feature section addresses failure/edge cases

### Must Have
- Overview section explaining the app's purpose and constraints
- Data model section defining entities and relationships (accounts, transactions, categories, budgets, recurring rules) — logical model, not tech-specific schema
- Quick expense entry: manual form, structured shorthand grammar with exact supported patterns, external app text input
- Split transactions: one transaction with multiple category line items
- Income management: manual + recurring with auto-creation on schedule
- Recurring expenses with same auto-creation behavior
- Account management: CRUD, types (cash/debit/savings/credit card), credit limits, transfers between accounts
- Credit card payments classified as transfers (not expenses)
- Categories: default set for expenses and income + user-defined custom categories
- Monthly budgets per category: progress tracking, warnings at thresholds, no rollover
- Analytics: spending by category, income vs expenses monthly, trends over time, per-account breakdown
- Offline-first: all data local, transactional integrity for balance updates
- Initial setup wizard: currency selection, first account creation, optional recurring income setup
- UI guidelines: navigation structure, dashboard layout, transaction list behavior (technology-agnostic)
- Edge cases section covering: negative balances, recurring catch-up on launch, category deletion/reassignment, account closure, date handling, future/backdated transactions, impossible recurring dates, opening balances
- Out-of-scope section with ≥15 items including: multi-user, sync, export, multi-currency, bank APIs, OCR/receipt scanning, push notifications, tags, financial goals, debt payoff planning, investment tracking, tax reporting, undo/redo, file attachments, reports/PDF generation, budget rollover, full-text search
- Single currency configured once at setup (cannot be changed)
- In-app indicators only for warnings (no push notifications)

### Must NOT Have (Guardrails)
- **No technology references**: Zero mentions of Swift, Kotlin, React, Flutter, SQL, etc. The spec is pure product.
- **No "natural language" or "NLP" terminology**: Use "structured shorthand grammar" to prevent misinterpretation as requiring ML/AI
- **No platform-specific concepts**: "External app text input" not "share intent" or "share extension"
- **No implementation guidance**: Don't tell implementers HOW to build, only WHAT to build
- **No scope creep**: Every feature listed in "Out of Scope" must stay there. The spec should not hint at "future phases" or "nice to haves" beyond what's specified.
- **No vague acceptance criteria**: Every feature must have concrete, observable behavior descriptions

---

## Verification Strategy (MANDATORY)

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision
- **Infrastructure exists**: N/A (document task)
- **Automated tests**: None (this is a writing task)
- **Framework**: None

### QA Policy
QA is structural verification of the document content.

| Deliverable Type | Verification Tool | Method |
|------------------|-------------------|--------|
| Spec document | Bash (grep, wc) | Structural checks for sections, length, forbidden terms |

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Start Immediately — single task):
└── Task 1: Write spec.md [writing]

Wave FINAL (After Task 1):
├── Task F1: Plan compliance audit (deep)
└── Task F2: Spec quality review (deep)

Critical Path: Task 1 → F1/F2
```

### Dependency Matrix

| Task | Depends On | Blocks | Wave |
|------|------------|--------|------|
| 1 | — | F1, F2 | 1 |
| F1 | 1 | — | FINAL |
| F2 | 1 | — | FINAL |

### Agent Dispatch Summary

| Wave | # Parallel | Tasks → Agent Category |
|------|------------|----------------------|
| 1 | **1** | T1 → `writing` |
| FINAL | **2** | F1 → `deep`, F2 → `deep` |

---

## TODOs

- [x] 1. Write the complete product specification to `spec.md`

  **What to do**:
  Write a comprehensive, technology-agnostic product specification as a markdown file at the project root (`spec.md`). The document must fully specify a personal money management app that a developer could implement without asking clarifying questions.

  The spec must include ALL of the following sections with substantive content:

  **1. Overview**: Single-user offline-first money management app. Single currency. All data local.

  **2. Data Model** (logical, not tech-specific):
  Define entities and their relationships. Key entities:
  - **Account**: name, type (cash / debit-checking / savings / credit-card), balance, credit limit (credit cards only). Cash/debit/savings balances represent money held. Credit card balance represents money owed.
  - **Transaction**: amount, date, account, type (expense/income/transfer), note (optional), merchant/source (optional). Expenses have a source account. Income has a destination account. Transfers have from-account and to-account.
  - **Transaction Line Item**: For split transactions — each line item has an amount and a category. A transaction's line items must sum to the transaction total. Non-split transactions have exactly one line item.
  - **Category**: name, icon/color identifier, type (expense/income). Ships with defaults, user can CRUD custom ones.
  - **Budget Rule**: category, monthly limit amount. One budget per category per month. No rollover.
  - **Recurring Rule**: template for auto-creating transactions on schedule. Has amount, account, category, merchant/source, frequency (weekly/bi-weekly/monthly), day of recurrence, start date, optional end date.

  **3. Features** (each with behavior description + edge cases):

  **3a. Quick Expense Recording**:
  - Manual entry form: amount (required), account (required, default to most recent), category (required, default to most frequent), note, merchant (autocomplete from history), date (default today). Reachable in one tap from anywhere.
  - Structured shorthand grammar: user types a string, app parses into structured expense. Define EXACT supported patterns:
    - `[amount] [category-keyword]` → "$45 groceries"
    - `[amount] [category-keyword] at [merchant]` → "$45 groceries at Walmart"
    - `[amount] [merchant]` → "$15 uber" (infer category from merchant history)
    - `[category-keyword] [amount]` → "coffee 5.50"
    - `[amount] [category-keyword] from [account-name]` → "rent 1200 from checking"
  - Parsing rules: extract numeric amount (with/without currency symbol), match known category keywords, match known merchants from history, match known account names. Unrecognized text → note field. Always show confirmation screen with pre-filled fields before saving.
  - Split entry: after parsing or on manual form, user can tap "split" to divide the transaction into multiple category line items that sum to the total.
  - External app text input: app registers to receive text from other apps. Opens the structured shorthand parser pre-filled. Same confirmation flow.

  **3b. Income Management**:
  - Manual entry: amount, destination account, category (default income categories: Salary, Freelance, Gift, Refund, Investment, Other), source, date, note.
  - Recurring income: define rules with amount, destination account, category, source, frequency, day of recurrence, start/end date. App auto-creates income transactions on schedule. If app wasn't opened on the date, create all missed entries on next launch.

  **3c. Recurring Expenses**:
  - Same structure as recurring income but for expenses: amount, source account, category, merchant, frequency, day, start/end date.
  - Same auto-creation and catch-up behavior.
  - Editing a recurring rule: user chooses "this instance only" (detaches from rule) or "this and all future instances" (modifies the rule going forward).
  - Pausing: user can deactivate a recurring rule without deleting it. Reactivating resumes from current date (does NOT back-create paused period).
  - Impossible dates: if rule is "31st monthly" and month has 30 days, create on last day of month. Feb 29 in non-leap year → Feb 28.

  **3d. Account Management**:
  - CRUD for accounts. Account types: cash, debit/checking, savings, credit card.
  - Credit cards: track balance owed + credit limit. Display available credit (limit - owed).
  - Account dashboard: list all accounts with name, type, balance. Credit cards show owed + limit + available. Tap account → transaction history for that account.
  - Transfers between accounts: from-account, to-account, amount, date, note. Debits source, credits destination. Transfer TO credit card reduces balance owed. Transfers do NOT appear in spending analytics or budgets.
  - Account closure: mark as closed after confirmation. Closed accounts remain in historical data but don't appear as options for new transactions.
  - Opening balance: when creating an account, the initial balance is set as starting state — it is NOT an income transaction and does NOT appear in analytics.
  - Net worth: display total of all positive balances minus all credit card balances owed.

  **3e. Categories**:
  - Default expense categories: Housing, Groceries, Transport, Dining Out, Entertainment, Health, Utilities, Shopping, Education, Subscriptions, Other.
  - Default income categories: Salary, Freelance, Gift, Refund, Investment, Other.
  - User can: create, rename, delete (only if no transactions use it, or reassign first), reorder.
  - Each category has name + icon/color identifier.
  - Merging categories: out of scope.

  **3f. Budgeting**:
  - Set monthly spending limit per expense category. One budget per category.
  - Budget view shows per category: spent this month, limit, remaining, progress percentage.
  - Visual indicators: normal (under 80%), warning (80-99%), over-budget (≥100%).
  - Over-budget: show warning on entry, do NOT block the expense.
  - Categories with a budget but $0 spent: show as $0/$limit.
  - Spending in categories without a budget: show in a separate "unbudgeted" summary.
  - No rollover: every month starts fresh.
  - Budget period: always calendar month (1st to last day).

  **3g. Analytics** (all computed locally):
  - Spending by category: bar or pie chart, selectable time period (this month, last month, last 3/6/12 months, custom range). Only counts expenses, not transfers.
  - Income vs expenses: monthly bar chart comparing totals. Show net (income - expenses).
  - Spending trends: line chart, weekly or monthly granularity. Compare current vs previous period. Show trend direction.
  - Per-account breakdown: select account → transaction history with filters (date, category, type) + total inflows/outflows + balance over time chart.

  **4. Data & Storage**:
  - Fully offline. Zero network. All data device-local.
  - Transactional integrity: balance update + transaction record succeed or fail together. Delete reverses effect. Edit adjusts accordingly.
  - Future-dated transactions: allowed, affect balance immediately (scheduled, not held).
  - Backdated transactions: allowed, recalculate budget for affected period.

  **5. Initial Setup Wizard**:
  - Step 1: Choose currency (once, cannot be changed).
  - Step 2: Create at least one account with opening balance.
  - Step 3: Optionally set up recurring income.

  **6. UI Guidelines** (structural, not visual):
  - Primary navigation with 5 items: Dashboard/Home, Transactions, Add (prominent), Budgets, Analytics.
  - Dashboard: net worth, account balances summary, budget alerts, last 5 transactions, quick-add.
  - Transaction list: newest first, shows date/amount/category icon/merchant/account. Filter by date/category/account/type. Search by merchant, note, amount.
  - The "Add" action must be the most prominent and fastest to reach element in the navigation.

  **7. Edge Cases** (compile from above + additional):
  - Negative balances: warn, don't block (except credit limit is informational only — no block).
  - Recurring catch-up on launch: create all missed entries, show summary of what was auto-created.
  - Category deletion: reassign transactions first.
  - Account closure: preserved in history, hidden from new transaction forms.
  - All dates: local device time, no timezone handling.
  - Large amounts: support up to 999,999,999.99, two decimal places.
  - Zero-amount transactions: not allowed (reject with validation error).
  - Duplicate account names: allowed (user's choice).
  - Currency display: derive symbol position and decimal separator from currency choice.

  **8. Out of Scope** (must have ≥15 items):
  List explicitly: multi-user/family sharing, cloud sync/remote backup, data export (CSV/PDF/etc.), local backup/restore, multi-currency, bank API integrations (Plaid etc.), receipt scanning/OCR, push notifications, tags (beyond categories), split transactions across accounts (split is category-only), financial goals/savings targets, debt payoff planning, investment tracking, tax reporting, undo/redo, file/image attachments to transactions, reports/PDF generation, budget rollover, full-text search across all data, category merging, recurring rules with custom intervals (only weekly/bi-weekly/monthly supported), forecasting/projections.

  **Must NOT do**:
  - Do NOT reference any technology, framework, language, or platform
  - Do NOT use the terms "natural language", "NLP", or "AI" — use "structured shorthand grammar"
  - Do NOT use platform terms like "share intent", "share extension" — use "external app text input"
  - Do NOT provide implementation guidance (HOW) — only specify behavior (WHAT)
  - Do NOT add any features not listed above
  - Do NOT suggest "future phases" or "nice to haves"

  **Recommended Agent Profile**:
  - **Category**: `writing`
    - Reason: This is a documentation/specification writing task, not code implementation
  - **Skills**: []
    - No specialized skills needed — pure document creation from detailed requirements
  - **Skills Evaluated but Omitted**:
    - `frontend-ui-ux`: Not building UI, just specifying it abstractly
    - `playwright`: No browser verification needed for a document

  **Parallelization**:
  - **Can Run In Parallel**: NO (only task)
  - **Parallel Group**: Wave 1 (solo)
  - **Blocks**: F1, F2
  - **Blocked By**: None

  **References** (CRITICAL - Be Exhaustive):

  **Source Material**:
  - `intial.md` — User's original feature list and technology list. Read this to understand the user's voice and priorities.

  **Context from Planning Session** (all decisions listed above in "What to do" — the executor should follow them exactly):
  - Credit card payments = transfers (not expenses)
  - Split transactions = YES (one transaction, multiple category line items summing to total)
  - Budget rollover = NO
  - Data model = feature parity across stacks (not identical schema)
  - Notifications = in-app only
  - Backup = explicitly out of scope
  - Structured shorthand grammar (NOT "natural language")
  - Recurring edit = "this instance" or "this and all future"
  - Opening balance = initial state, not income

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Spec file exists with sufficient content
    Tool: Bash
    Preconditions: Task 1 completed
    Steps:
      1. Run: test -f spec.md && echo "EXISTS" || echo "MISSING"
      2. Run: wc -l spec.md
      3. Assert: file exists AND line count > 200
    Expected Result: "EXISTS" and line count > 200
    Failure Indicators: File missing or < 200 lines
    Evidence: .sisyphus/evidence/task-1-file-exists.txt

  Scenario: All required sections present
    Tool: Bash
    Preconditions: spec.md exists
    Steps:
      1. Run: for section in "Overview" "Data Model" "Quick" "Shorthand" "Income" "Recurring" "Account" "Transfer" "Categor" "Budget" "Analytics" "Edge Case" "Out of Scope" "Setup" "Dashboard"; do grep -qi "$section" spec.md && echo "PASS: $section" || echo "FAIL: missing $section"; done
      2. Assert: all sections return PASS
    Expected Result: 15/15 PASS
    Failure Indicators: Any FAIL line in output
    Evidence: .sisyphus/evidence/task-1-sections-check.txt

  Scenario: No technology references in spec
    Tool: Bash
    Preconditions: spec.md exists
    Steps:
      1. Run: grep -inE "(swift|kotlin|react|flutter|capacitor|fulcro|javascript|typescript|python|sql|sqlite|realm|core.?data|room|redux|riverpod|provider|swiftui|jetpack|compose)" spec.md | head -20
      2. Assert: zero matches (empty output)
    Expected Result: No output (no tech references found)
    Failure Indicators: Any line of output means a tech reference leaked in
    Evidence: .sisyphus/evidence/task-1-no-tech-refs.txt

  Scenario: Out-of-scope has sufficient exclusions
    Tool: Bash
    Preconditions: spec.md exists
    Steps:
      1. Run: awk '/[Oo]ut.of.[Ss]cope/,/^#[^#]/' spec.md | grep -c '^\s*[-*]'
      2. Assert: count >= 15
    Expected Result: 15 or more exclusion items
    Failure Indicators: Count < 15
    Evidence: .sisyphus/evidence/task-1-out-of-scope-count.txt

  Scenario: No forbidden terminology
    Tool: Bash
    Preconditions: spec.md exists
    Steps:
      1. Run: grep -inE "(natural language|NLP|share intent|share extension|artificial intelligence)" spec.md | head -10
      2. Assert: zero matches
    Expected Result: No output
    Failure Indicators: Any match means forbidden terminology was used
    Evidence: .sisyphus/evidence/task-1-no-forbidden-terms.txt

  Scenario: Structured shorthand grammar patterns defined
    Tool: Bash
    Preconditions: spec.md exists
    Steps:
      1. Run: grep -c "Walmart\|groceries\|amount.*category\|pattern" spec.md
      2. Assert: count >= 3 (multiple pattern examples exist)
    Expected Result: 3+ matches showing grammar patterns are documented
    Failure Indicators: count < 3
    Evidence: .sisyphus/evidence/task-1-grammar-patterns.txt
  ```

  **Evidence to Capture:**
  - [ ] task-1-file-exists.txt
  - [ ] task-1-sections-check.txt
  - [ ] task-1-no-tech-refs.txt
  - [ ] task-1-out-of-scope-count.txt
  - [ ] task-1-no-forbidden-terms.txt
  - [ ] task-1-grammar-patterns.txt

  **Commit**: YES
  - Message: `docs: add technology-agnostic product specification for money management app`
  - Files: `spec.md`
  - Pre-commit: QA scenarios above

---

## Final Verification Wave (MANDATORY — after ALL implementation tasks)

> 2 review agents run in PARALLEL. ALL must APPROVE. Rejection → fix → re-run.

- [ ] F1. **Plan Compliance Audit** — `deep`
  Read the plan end-to-end. For each "Must Have": verify it exists in spec.md (grep for key terms). For each "Must NOT Have": search spec.md for forbidden patterns — reject with line number if found. Check all evidence files exist in .sisyphus/evidence/. Compare deliverable against plan requirements.
  Output: `Must Have [N/N] | Must NOT Have [N/N] | Evidence [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. **Spec Quality Review** — `deep`
  Read spec.md cover to cover. Verify: every feature has edge case coverage, data model entities are consistent with feature descriptions, no internal contradictions, no technology references, out-of-scope list has ≥15 items, structured shorthand grammar has exact patterns (not vague "parses text"), split transaction behavior is clearly defined, credit card payment-as-transfer is documented, budget behavior is unambiguous. Flag any section a developer would need to ask a clarifying question about.
  Output: `Sections [N/N complete] | Consistency [PASS/FAIL] | Ambiguities [N found] | VERDICT: APPROVE/REJECT`

---

## Commit Strategy

| After Task | Message | Files | Verification |
|------------|---------|-------|--------------|
| 1 | `docs: add technology-agnostic product specification for money management app` | spec.md | QA scenarios pass |

---

## Success Criteria

### Verification Commands
```bash
# File exists and has substance
test -f spec.md && wc -l spec.md  # Expected: >200 lines

# All sections present
for section in "Overview" "Data Model" "Quick" "Shorthand" "Income" "Recurring" "Account" "Transfer" "Categor" "Budget" "Analytics" "Edge Case" "Out of Scope" "Setup" "Dashboard"; do
  grep -qi "$section" spec.md && echo "PASS: $section" || echo "FAIL: $section"
done
# Expected: all PASS

# No technology references
grep -inE "(swift|kotlin|react|flutter|capacitor|fulcro|javascript|typescript|python|sql|sqlite)" spec.md
# Expected: no output

# Out-of-scope has ≥15 items
awk '/[Oo]ut.of.[Ss]cope/,/^#[^#]/' spec.md | grep -c '^\s*[-*]'
# Expected: ≥15

# No forbidden terms
grep -inE "(natural language|NLP|share intent|share extension)" spec.md
# Expected: no output
```

### Final Checklist
- [ ] spec.md exists at project root with >200 lines
- [ ] All 15 required sections present
- [ ] Zero technology/platform references
- [ ] Zero forbidden terminology
- [ ] ≥15 out-of-scope items
- [ ] Split transactions documented
- [ ] Credit card payments = transfers documented
- [ ] Structured shorthand grammar has exact patterns
- [ ] Budget rollover explicitly excluded
- [ ] All evidence files captured
