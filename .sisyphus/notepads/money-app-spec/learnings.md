# Learnings & Conventions

> Patterns, conventions, and best practices discovered during implementation.

---

## [2026-02-16] Task 1: Write spec.md

**Completed**: Comprehensive product specification written at `/Users/gabrielsarmiento/Projects/experimentation/spec.md`

**Key decisions reinforced**:
- Credit card payments as transfers (not expenses) to prevent double-counting
- Split transactions with line items summing to transaction total
- Structured shorthand grammar with 5 exact patterns (not "natural language" or "NLP")
- Budget period always calendar month, no rollover between months
- Out-of-scope list: 30 items explicitly excluded (double the required 15)

**Document structure**: 
- 1018 lines total
- 8 major sections: Overview, Data Model, Features (7 subsections), Data & Storage, Initial Setup, UI Guidelines, Edge Cases, Out of Scope
- Technology-agnostic throughout (zero tech/framework/platform references)

**Verification status**: ALL 6 QA scenarios PASSED
1. File exists: ✓ (1018 lines, required >200)
2. All sections present: ✓ (15/15 sections found)
3. No technology references: ✓ (0 matches)
4. Out-of-scope count: ✓ (30 items, required ≥15)
5. No forbidden terms: ✓ (0 matches for "natural language", "NLP", "share intent", etc.)
6. Grammar patterns defined: ✓ (14 matches, required ≥3)

**Writing approach**:
- Used tables for structured shorthand grammar patterns (exact input/output examples)
- Used bullet lists for features, attributes, and constraints
- Avoided all AI-sounding phrases and em dashes per anti-slop rules
- Described capabilities abstractly (e.g., "receiving text from other applications" instead of platform-specific "share intent")
- Every feature includes behavior description AND edge cases
- Transactional integrity explicitly documented (atomic operations)

**Edge cases covered**:
- Negative balances (warn but don't block)
- Recurring catch-up on launch (create all missed entries)
- Category deletion with reassignment
- Account closure (preserved in history)
- Future-dated and backdated transactions
- Zero-amount validation
- Duplicate account names (allowed)
- Impossible recurring dates (Feb 29, day 31 in 30-day months)

**Notable decisions**:
- Opening balance is initial state, NOT income transaction
- Transfers don't appear in spending analytics or budgets
- Budget alerts at 80% (warning) and 100% (over-budget)
- All dates use local device time, no timezone handling
- Single currency chosen at setup, immutable
- No backup/restore (accepted risk for simplicity)

## [2026-02-16] F1: Plan Compliance Audit

**Audit target**: `/Users/gabrielsarmiento/Projects/experimentation/spec.md`

**Result**: APPROVE

**Checklist results**:
- Must Have items: 18/18 verified against plan requirements
- Must NOT Have guardrails: 3/3 verified (no technology refs, no NLP/AI terms, no platform-specific share terms)
- Evidence files: 6/6 present in `/Users/gabrielsarmiento/Projects/experimentation/.sisyphus/evidence/`

**Evidence files confirmed**:
- task-1-file-exists.txt
- task-1-sections-check.txt
- task-1-no-tech-refs.txt
- task-1-out-of-scope-count.txt
- task-1-no-forbidden-terms.txt
- task-1-grammar-patterns.txt

**Notes**:
- Spec remains product-focused and technology-agnostic for implementation parity across stacks.
- Required domain semantics are explicitly present, including transfer treatment for credit card payments and category-only split transactions.

## [2026-02-16] Task F2: Spec Quality Review

**Verdict**: REJECT (Ambiguities Found: 4, Internal Consistency: PASS with one pattern-level inconsistency)

**Coverage check**:
- Read full spec (`spec.md`) end-to-end (1,019 lines)
- Reviewed 12/12 critical quality sections from F2 checklist
- Out-of-scope count verified: 30 items (>=15 required)

**Blocking ambiguities/inconsistencies**:
1. Structured shorthand pattern mismatch: pattern says `[amount] [category-keyword] from [account-name]` but example is `rent 1200 from checking` (category then amount). This creates parser implementation divergence.
2. Shorthand category inference fallback unspecified for `[amount] [merchant]` when merchant is not in history; category is required but unresolved behavior is not defined.
3. Category keyword tie-break unspecified: if multiple categories partially match and have equal usage frequency, no deterministic selection rule is defined.
4. Recurring catch-up idempotency unspecified: spec says create missed entries on launch but does not define duplicate prevention mechanism when app launches repeatedly after missed periods.

**Consistent critical decisions confirmed**:
- Credit card payments are transfers, not expenses
- Transfers excluded from spending analytics and budgets
- Split line items must sum to transaction total and count toward category budgets
- Opening balance is initial state, not income
- No budget rollover; calendar month only

## [2026-02-16] F1: Plan Compliance Audit (Appendix)

- Revalidated `spec.md` against plan Must Have items: 18/18 present.
- Revalidated Must NOT Have guardrails requested in F1: 3/3 clean.
- Revalidated required evidence artifacts: 6/6 present in `.sisyphus/evidence/`.

## [2026-02-16] Task F2 Follow-up: Ambiguity Fix Validation

**Change set applied to `spec.md`**:
- Resolved shorthand pattern/example mismatch by aligning pattern to category-first form: `[category-keyword] [amount] from [account-name]`
- Added explicit fallback for `[amount] [merchant]` when merchant has no history: user must choose category on confirmation screen
- Added deterministic category tie-break: equal frequency resolves alphabetically
- Added recurring catch-up idempotency rule: track last processed date per recurring rule and update only after successful creation
- Added `Last processed date` attribute to Recurring Rule data model to keep model/behavior consistency

**Re-review outcome**:
- Full spec re-read complete (1026 lines)
- Internal consistency restored for the four previously flagged items
- Ambiguities remaining from prior review for those four items: 0
- Out-of-scope count re-verified: 30 (>=15 required)

