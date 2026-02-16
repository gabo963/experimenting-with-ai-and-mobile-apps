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

