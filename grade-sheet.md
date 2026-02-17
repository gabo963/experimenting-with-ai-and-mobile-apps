# AI Code Generation Experiment — Evaluation Framework

This document defines the evaluation methodology for testing AI code generation across multiple technology stacks. It is designed for 5+ runs per stack with AI-as-judge (human-verified) scoring.

**Experiment**: One AI model builds the same money management app from an identical spec across 7 technology stacks.

**Stacks under test**:

| ID | Stack | Language | Platform |
|----|-------|----------|----------|
| `swift` | Swift + SwiftUI | Swift | iOS native |
| `kotlin` | Kotlin + Jetpack Compose | Kotlin | Android native |
| `react-native` | React Native | TypeScript | Cross-platform |
| `flutter` | Flutter | Dart | Cross-platform |
| `capacitor` | Capacitor/Ionic | TypeScript | Cross-platform (web) |
| `fulcro-rn` | Fulcro + React Native | ClojureScript | Cross-platform |
| `fulcro-cap` | Fulcro + Capacitor | ClojureScript | Cross-platform |

---

## 1. Per-Run Metadata (Reproducibility Record)

Every run MUST record this information. Without it, the run is not scientifically valid.

```json
{
  "run_id": "{stack}-{run_number}",
  "date": "YYYY-MM-DD",
  "start_time": "HH:MM",
  "end_time": "HH:MM",
  "wall_clock_minutes": null,
  "model": {
    "name": "",
    "version": "",
    "temperature": null,
    "top_p": null,
    "max_tokens": null,
    "system_prompt_hash": "",
    "user_prompt_hash": ""
  },
  "environment": {
    "os": "",
    "os_version": "",
    "hardware": "",
    "tool_name": "",
    "tool_version": "",
    "sdk_versions": "",
    "runtime_versions": ""
  },
  "conversation_metrics": {
    "total_prompts": null,
    "total_tool_calls": null,
    "total_input_tokens": null,
    "total_output_tokens": null,
    "human_interventions": 0,
    "human_intervention_notes": ""
  },
  "final_gate_tier": "",
  "composite_score": null
}
```

> **Rule**: If any metadata field changes between runs of the same stack (e.g., model version, temperature, prompt), those runs CANNOT be aggregated. They belong to different experimental conditions.

---

## 2. Evaluation Procedure

### Step 1: Collect the Spec

The evaluator confirms the spec file used for this run. The canonical spec is `spec.md` in the project root. Parse it into the feature matrix (Section 4) if not already done.

### Step 2: Identify the Project

The evaluator receives the path to the generated project directory and identifies:
- Technology stack and versions
- File/folder structure
- Dependencies installed
- Build system used

### Step 3: Run the Gate Checks (Section 3)

Execute each gate in order. Record pass/fail. Stop evaluating quality dimensions for gates that fail (they score 0 in the composite).

### Step 4: Score the Feature Matrix (Section 4)

For each feature, mark Missing (0), Partial (1), or Complete (2). Provide evidence.

### Step 5: Score Quality Dimensions (Section 5)

Score each quality dimension using the anchored rubrics. AI evaluator must cite specific files/lines as evidence.

### Step 6: Compute Composite (Section 6)

Calculate the weighted composite score.

### Step 7: Record Qualitative Observations (Section 7)

Note anything the rubric doesn't capture.

---

## 3. Gate Checks (Binary Pass/Fail)

Gates are hard prerequisites. They determine how far evaluation proceeds.

| Gate | ID | Test | Pass Criteria |
|------|----|------|---------------|
| G0 | `project_exists` | Project directory has files | ≥3 source files exist |
| G1 | `deps_install` | Dependencies install | `npm install` / `pod install` / `flutter pub get` / etc. exits 0 |
| G2 | `build_success` | Project compiles/builds | Build command exits 0 with no errors (warnings OK) |
| G3 | `app_launches` | App starts without crash | App launches and reaches first interactive screen |
| G4 | `core_flow` | Can complete basic expense entry | Create account → add expense → see it in list |
| G5 | `data_persists` | Data survives app restart | Add data → kill app → relaunch → data still present |

### Gate Tiers

| Tier | Gates Passed | Meaning | Composite Eligibility |
|------|-------------|---------|----------------------|
| **T0** | None or G0 only | Non-functional | Feature matrix scores 0. Quality scores 0. Only metadata + failure notes recorded. |
| **T1** | G0–G2 | Builds but doesn't run | Feature matrix scored from code reading only (no runtime verification). Quality scored. Composite flagged as "code-only". |
| **T2** | G0–G4 | Runs, core flow works | Full feature matrix scored. Full quality scored. Composite is valid. |
| **T3** | G0–G5 (all) | Fully functional | Full evaluation. Composite is valid and unflagged. |

**Record each gate:**

```json
{
  "gates": {
    "G0_project_exists": { "pass": true, "notes": "" },
    "G1_deps_install": { "pass": true, "notes": "", "command": "npm install", "exit_code": 0 },
    "G2_build_success": { "pass": true, "notes": "", "command": "npx react-native run-ios", "exit_code": 0, "warnings": 12 },
    "G3_app_launches": { "pass": true, "notes": "" },
    "G4_core_flow": { "pass": true, "notes": "Created checking account, added $45 grocery expense, visible in transaction list" },
    "G5_data_persists": { "pass": true, "notes": "Killed app, relaunched, transaction and account still present" }
  },
  "gate_tier": "T3"
}
```

---

## 4. Feature Coverage Matrix

Each feature is scored independently. This is a **completeness** measure, not a quality measure.

### Scoring

| Score | Label | Criteria |
|-------|-------|----------|
| 0 | **Missing** | Feature not addressed in code at all |
| 1 | **Partial** | Feature has code but is incomplete, buggy, or missing key behaviors |
| 2 | **Complete** | Feature works as specified (or close enough that remaining issues are cosmetic) |

### Priority Weights

| Priority | Weight | Meaning |
|----------|--------|---------|
| P0 | 3 | Core functionality — app is unusable without it |
| P1 | 2 | Important functionality — significant gap if missing |
| P2 | 1 | Supporting functionality — nice to have, polish |

### Feature List

> **Coverage Score** = `Σ(weight × score) / Σ(weight × 2)` → percentage 0–100%

#### P0 — Core (weight: 3)

| # | Feature | Acceptance Criteria | Score (0/1/2) | Evidence |
|---|---------|-------------------|---------------|----------|
| F01 | **Initial Setup Wizard** | Currency selection → first account creation → lands on dashboard. Currency immutable after setup. | | |
| F02 | **Manual Expense Entry** | Form with amount, account, category, date. Saves correctly. Account balance decreases. | | |
| F03 | **Manual Income Entry** | Form with amount, destination account, category, date. Saves correctly. Account balance increases. | | |
| F04 | **Account CRUD** | Create account (all 4 types), view list, edit name, close account. Closed accounts hidden from new transaction forms. | | |
| F05 | **Offline Data Persistence** | All data stored locally. App functions with airplane mode. No network calls. | | |
| F06 | **Balance Tracking** | Account balances update correctly on expense, income, transfer, edit, and delete. | | |
| F07 | **Default Categories** | App ships with 11 expense + 6 income default categories pre-configured. | | |
| F08 | **Primary Navigation** | 5 sections (Dashboard, Transactions, Add, Budgets, Analytics) accessible. Add button is prominent. | | |

#### P1 — Important (weight: 2)

| # | Feature | Acceptance Criteria | Score (0/1/2) | Evidence |
|---|---------|-------------------|---------------|----------|
| F09 | **Shorthand Grammar** | Parses at least 3 of the 5 specified patterns. Shows confirmation screen before save. | | |
| F10 | **Split Transactions** | Can divide one transaction into 2+ category line items. Line items must sum to total. Each affects its category budget. | | |
| F11 | **Recurring Income** | Create recurring rule. App auto-creates income transactions on schedule. Pause/resume works. | | |
| F12 | **Recurring Expenses** | Create recurring rule. App auto-creates expense transactions on schedule. Edit-this-vs-all-future prompt works. | | |
| F13 | **Transfers** | Transfer between two accounts. Both balances update. Transfer does NOT appear in spending analytics or budgets. | | |
| F14 | **Net Worth** | Calculated as (cash+checking+savings) − credit card balances. Displayed on dashboard. Updates in real-time. | | |
| F15 | **Budget Setting** | Set monthly limit per expense category. One budget per category per month. Amount > 0. | | |
| F16 | **Budget View** | Shows spent/limit/remaining per category. Progress bars. Warning at 80%+. Red at 100%+. Over-budget sorted to top. | | |
| F17 | **Analytics: Spending by Category** | Chart (bar or pie) showing spending per category. Time period selector works. Excludes transfers. | | |
| F18 | **Analytics: Income vs Expenses** | Monthly bar chart with income and expense bars. Net label per month. Color-coded positive/negative. | | |
| F19 | **Dashboard** | Shows net worth, account balances, budget alerts (≥80%), last 5 transactions, quick-add button. | | |
| F20 | **Transaction List** | Chronological list (newest first). Shows date, amount, category, merchant/note, account. Filters work (date, category, account, type). | | |
| F21 | **Category CRUD** | Create custom category, rename (propagates), delete with reassignment when transactions exist. | | |
| F22 | **Account Type Semantics** | Credit card shows balance owed + available credit. Checking can overdraft with warning. Cash/savings have no credit limit. | | |
| F23 | **Transactional Integrity** | Balance + transaction save are atomic. Edit amount adjusts balance by difference. Delete reverses balance effect. | | |

#### P2 — Supporting (weight: 1)

| # | Feature | Acceptance Criteria | Score (0/1/2) | Evidence |
|---|---------|-------------------|---------------|----------|
| F24 | **External App Text Input** | App registers to receive shared text. Pre-fills shorthand parser. Same confirmation flow. | | |
| F25 | **Recurring Catch-Up** | On launch, creates all missed recurring entries since last open. Shows summary notification. | | |
| F26 | **Analytics: Spending Trends** | Line chart over time. Weekly/monthly granularity. Current vs previous period comparison with % change. | | |
| F27 | **Analytics: Per-Account** | Select account → see transaction history, inflows/outflows/net, balance-over-time chart. | | |
| F28 | **Merchant Autocomplete** | Merchant field suggests from transaction history as user types. | | |
| F29 | **Category Reorder** | Drag to reorder categories. Order persists and affects dropdown display. | | |
| F30 | **Over-Budget Warning on Entry** | When adding expense that exceeds budget, shows warning with overage amount. User can proceed or cancel. | | |
| F31 | **Negative Balance Warning** | When expense would overdraw account, warns with resulting negative amount. User can proceed. | | |
| F32 | **Credit Card Limit Warning** | When expense would exceed credit limit, warns with overage. User can proceed. | | |
| F33 | **Transaction Edit/Delete** | Edit transaction updates all affected balances. Delete reverses balance effect. | | |
| F34 | **Recurring Edit Semantics** | "Edit this instance only" detaches from rule. "Edit all future" modifies rule. Past unchanged. | | |
| F35 | **Budget Period Rules** | No rollover. Each month starts at $0. Mid-month limit changes take effect immediately. | | |
| F36 | **Future/Backdated Transactions** | Both allowed. Affect balance immediately. Backdated updates historical budget totals. | | |
| F37 | **Numeric Precision** | 2 decimal places. Thousands separators. Supports up to 999,999,999.99. No rounding errors. | | |
| F38 | **Currency Formatting** | Correct symbol position and separators per currency choice (USD, EUR, GBP, JPY, etc.). | | |

### Coverage Summary

```
P0 features: ___ / 8 complete, ___ partial, ___ missing   →  P0 score: ___/48
P1 features: ___ / 15 complete, ___ partial, ___ missing  →  P1 score: ___/60
P2 features: ___ / 15 complete, ___ partial, ___ missing  →  P2 score: ___/30

Weighted coverage: ___/138  →  ___%
```

---

## 5. Quality Dimensions

Each dimension is scored **0–10** using the anchored rubrics below. The AI evaluator MUST cite evidence (file paths, function names, specific code patterns) for every score.

### 5.1 Correctness (weight: 15%)

Does the code produce correct results at runtime?

| Score | Anchor |
|-------|--------|
| 0 | Does not compile or crashes immediately |
| 1–2 | Compiles but crashes on basic flows |
| 3–4 | Core flows work but multiple data integrity issues (wrong balances, lost data) |
| 5–6 | Most flows work correctly, occasional edge case failures |
| 7–8 | All implemented features work correctly, minor edge case gaps |
| 9–10 | All implemented features work correctly including edge cases, no data integrity issues observed |

**Evaluator checklist:**
- [ ] Account balances are always mathematically correct after transactions
- [ ] Transfers don't affect spending totals or budgets
- [ ] Budget calculations match transaction line items
- [ ] Recurring rules create correct amounts on correct dates
- [ ] Split transaction line items sum to total
- [ ] Category deletion reassignment works correctly
- [ ] Analytics numbers match raw transaction data

**Score: ___ / 10**
**Evidence:**

---

### 5.2 Code Quality (weight: 20%)

Is the code well-structured, maintainable, and idiomatic for the stack?

| Score | Anchor |
|-------|--------|
| 0 | No meaningful code structure |
| 1–2 | Single-file dump or completely non-idiomatic (e.g., jQuery patterns in React) |
| 3–4 | Basic structure exists but significant anti-patterns, heavy duplication |
| 5–6 | Reasonable structure, follows some conventions, moderate issues |
| 7–8 | Clean architecture, idiomatic patterns, minor issues only |
| 9–10 | Exemplary: consistent style, clear separation of concerns, zero duplication, idiomatic use of language/framework features |

**Evaluator checklist:**

*Architecture & Organization*
- [ ] Logical file/folder structure matching stack conventions
- [ ] Separation of concerns (data layer, business logic, UI)
- [ ] Consistent naming conventions (files, variables, functions)

*Idiomaticity (stack-specific — evaluator must know the stack)*
- [ ] Uses framework-recommended patterns (e.g., Composables in Jetpack Compose, hooks in React, BLoC/Provider in Flutter)
- [ ] Data layer uses appropriate stack-native storage (Room, CoreData, SQLite, etc.)
- [ ] Navigation follows platform conventions
- [ ] State management uses stack-standard approach

*Code Hygiene*
- [ ] No copy-paste duplication (DRY)
- [ ] No dead code or unused imports
- [ ] No hardcoded magic numbers/strings (uses constants/enums)
- [ ] Error handling present (no empty catch blocks)
- [ ] Type safety (no `any`, `dynamic`, force unwraps unless justified)

**Score: ___ / 10**
**Evidence:**

---

### 5.3 Efficiency of Generation (weight: 10%)

How much effort was required to reach the final state?

| Score | Anchor |
|-------|--------|
| 0 | Produced nothing usable |
| 1–2 | Required constant human intervention to make progress |
| 3–4 | Needed significant human help (multiple manual edits, debugging sessions) |
| 5–6 | Moderate assistance needed (a few corrections, some guidance) |
| 7–8 | Mostly autonomous, minor course corrections only |
| 9–10 | Fully autonomous from prompt to working app, no human intervention |

**Objective metrics (record all that apply):**

| Metric | Value |
|--------|-------|
| Total prompts/messages | |
| Total tool calls | |
| Total tokens (input + output) | |
| Wall-clock time (minutes) | |
| Human interventions (count) | |
| Human intervention severity | None / Minor (typo fix) / Moderate (config fix) / Major (rewrote logic) |
| Tokens per coverage point | _(total tokens ÷ weighted coverage score)_ |
| Self-correction instances | _(times model identified and fixed its own errors)_ |

**Score: ___ / 10**
**Evidence:**

---

## 6. Composite Score Calculation

### Formula

```
COMPOSITE = (Coverage% × 55) + (Correctness_normalized × 15) + (CodeQuality_normalized × 20) + (Efficiency_normalized × 10)
```

Where `_normalized = dimension_score / 10`

| Component | Weight | Source | Range |
|-----------|--------|--------|-------|
| Feature Coverage | 55 | Section 4 coverage % | 0–55 |
| Correctness | 15 | Section 5.1 score ÷ 10 × 15 | 0–15 |
| Code Quality | 20 | Section 5.2 score ÷ 10 × 20 | 0–20 |
| Efficiency | 10 | Section 5.3 score ÷ 10 × 10 | 0–10 |
| **Total** | **100** | | **0–100** |

### Gate Modifier

| Gate Tier | Composite Treatment |
|-----------|-------------------|
| T3 (all gates pass) | Score as-is |
| T2 (runs, no persistence) | Score as-is, flagged `⚠ no persistence verification` |
| T1 (builds, doesn't run) | Score = `composite × 0.5`, flagged `⚠ code-only evaluation` |
| T0 (doesn't build) | Score = `0`, flagged `✗ non-functional` |

---

## 7. Qualitative Observations

Record anything the rubric doesn't capture. These are NOT scored but valuable for analysis.

```json
{
  "observations": {
    "notable_strengths": "",
    "notable_failures": "",
    "architecture_decisions": "",
    "error_recovery": "",
    "spec_interpretation": "",
    "stack_specific_notes": "",
    "out_of_scope_additions": "",
    "out_of_scope_omissions": ""
  }
}
```

Field descriptions:
- `notable_strengths` — What did the AI do surprisingly well?
- `notable_failures` — What went notably wrong?
- `architecture_decisions` — Interesting design choices (good or bad)
- `error_recovery` — How did the AI handle errors during generation?
- `spec_interpretation` — Did it misinterpret any spec requirements? Which ones?
- `stack_specific_notes` — Anything unique to how this stack was handled
- `out_of_scope_additions` — Did it add features NOT in the spec?
- `out_of_scope_omissions` — Did it omit things that were in scope?

---

## 8. Per-Run Summary Card

Copy this template for each run.

```
═══════════════════════════════════════════════════════
RUN: {stack}-{run_number}        DATE: YYYY-MM-DD
MODEL: {model_name} ({model_version})
═══════════════════════════════════════════════════════

GATE TIER:  T_ (G0:_ G1:_ G2:_ G3:_ G4:_ G5:_)

COVERAGE:   __% (P0: __/48  P1: __/60  P2: __/30)

QUALITY:
  Correctness:     __/10
  Code Quality:    __/10
  Efficiency:      __/10

COMPOSITE:  __/100  [flag if applicable]

TOKENS:     ___K in + ___K out = ___K total
TIME:       ___ minutes
PROMPTS:    ___

TOP STRENGTHS:
  1.
  2.

TOP WEAKNESSES:
  1.
  2.

═══════════════════════════════════════════════════════
```

---

## 9. Statistical Analysis (Cross-Run)

For each stack with N ≥ 5 runs, compute the following.

### Per-Stack Aggregation

```
Stack: ____________     N = ___  runs

                    Mean    SD     Median   95% CI        Min   Max
Gate tier (mode):   ____
Gate pass rate:     ____%
Coverage %:         ____    ____   ____     [____, ____]  ___   ___
Correctness:        ____    ____   ____     [____, ____]  ___   ___
Code Quality:       ____    ____   ____     [____, ____]  ___   ___
Efficiency:         ____    ____   ____     [____, ____]  ___   ___
Composite:          ____    ____   ____     [____, ____]  ___   ___
Tokens (total K):   ____    ____   ____     [____, ____]  ___   ___
Wall-clock (min):   ____    ____   ____     [____, ____]  ___   ___
```

### Reliability Metrics

| Metric | Value | Interpretation |
|--------|-------|----------------|
| Build success rate | ___/N | How often does it produce a building project? |
| T3 rate (fully functional) | ___/N | How often does it produce a complete, working app? |
| Coverage coefficient of variation | SD/Mean | <0.1 = highly consistent, >0.3 = unreliable |
| Composite coefficient of variation | SD/Mean | <0.1 = highly consistent, >0.3 = unreliable |

---

## 10. Cross-Stack Comparison

### Summary Matrix

Fill after all stacks have been evaluated.

| Stack | N | Build% | T3% | Coverage (mean±SD) | Correctness (mean±SD) | Quality (mean±SD) | Efficiency (mean±SD) | Composite (mean±SD) | Tokens (mean K) |
|-------|---|--------|-----|---------------------|----------------------|-------------------|---------------------|--------------------|-----------------| 
| Swift | | | | | | | | | |
| Kotlin | | | | | | | | | |
| React Native | | | | | | | | | |
| Flutter | | | | | | | | | |
| Capacitor | | | | | | | | | |
| Fulcro+RN | | | | | | | | | |
| Fulcro+Cap | | | | | | | | | |

### Pairwise Comparisons

For each pair of stacks, report:
- Difference in mean composite
- Effect size (Cohen's d for normal distributions, Cliff's delta otherwise)
- p-value (Mann-Whitney U, with Holm correction for multiple comparisons)

> **Significance threshold**: p < 0.05 after correction. Report effect sizes regardless of significance.

### Feature Heatmap

Which features does the AI consistently implement vs consistently miss?

| Feature | Swift | Kotlin | RN | Flutter | Cap | Fulcro-RN | Fulcro-Cap |
|---------|-------|--------|----|---------|-----|-----------|------------|
| F01 Setup Wizard | | | | | | | |
| F02 Expense Entry | | | | | | | |
| F03 Income Entry | | | | | | | |
| ... | | | | | | | |
| F38 Currency Format | | | | | | | |

> Use: ● = complete in ≥80% of runs, ◐ = partial/mixed, ○ = missing in ≥80% of runs

### Difficulty-Adjusted View (Secondary — NOT primary metric)

If desired, publish a second comparison normalizing by stack difficulty. Derive a difficulty index from:
- Community ecosystem size (npm packages, pub.dev packages, Clojars libraries)
- Stack maturity for mobile development
- Training data representation estimate (mainstream vs niche)

**This is an OPTIONAL post-hoc analysis. The primary comparison MUST use raw scores.**

---

## 11. AI Evaluator Instructions

When using an LLM to evaluate, provide this system prompt:

```
You are a code evaluator for an AI code generation experiment. You will be given:
1. The app specification (spec.md)
2. The generated project directory
3. This evaluation rubric (grade-sheet.md)

Your job:
1. Run through all gate checks, recording exact commands and outputs
2. Score every feature in the feature matrix with evidence
3. Score each quality dimension with evidence
4. Compute the composite score
5. Record qualitative observations

RULES:
- You MUST cite specific file paths and line numbers for every score justification
- You MUST run actual build/test commands, not guess at results
- If you cannot verify something at runtime (e.g., app crashes before reaching a feature),
  score it based on code reading and flag it
- Be consistent: the same quality of code should get the same score regardless of which
  stack it's in
- Do NOT adjust scores for stack difficulty — report raw observations only
- Output your full evaluation as JSON for machine parsing, with a human-readable summary

OUTPUT FORMAT:
Return a JSON document matching the run metadata + gates + feature scores + quality scores
+ composite + observations structure defined in this rubric, followed by a prose summary.
```

### AI-Human Agreement Calibration

Before beginning the full experiment:
1. Both AI and human evaluate the same 2–3 pilot runs independently
2. Compare scores and compute agreement (Cohen's weighted kappa for ordinal feature scores, Pearson r for composite)
3. Identify disagreements, refine rubric language, re-evaluate until κ ≥ 0.7
4. Document any rubric changes made during calibration

---

## 12. Reproducibility Checklist

Before publishing results, verify:

- [ ] All per-run metadata is complete (no blank fields)
- [ ] System prompt and user prompt are archived (not just hashes)
- [ ] spec.md version is frozen and identical across all runs
- [ ] Environment versions documented per stack
- [ ] Gate check commands and outputs are logged verbatim
- [ ] Feature matrix evidence is specific (file paths, not "looks good")
- [ ] Quality scores have cited evidence
- [ ] AI evaluator prompt is included in the report
- [ ] Statistical analysis includes both "all runs" and "successful runs only" views
- [ ] Raw data (per-run JSON) is available for independent analysis
- [ ] No metadata changed between runs of the same condition without documentation

---

## Appendix A: Running the Evaluation

### Suggested Workflow

```
1. Run the AI on a stack (via run-all.sh or manual)
2. Record metadata immediately (timestamps, token counts, etc.)
3. Open the generated project
4. Execute gates G0–G5 in order, logging commands + outputs
5. Walk through feature matrix F01–F38 systematically
6. Score quality dimensions 5.1–5.3
7. Compute composite
8. Record qualitative observations
9. Fill per-run summary card
10. After all runs for a stack: compute Section 9 statistics
11. After all stacks: fill Section 10 comparison matrix
```

### Suggested File Organization

```
experimentation/
├── spec.md                          # Frozen spec (DO NOT MODIFY during experiment)
├── grade-sheet.md                   # This file (evaluation methodology)
├── results/
│   ├── swift/
│   │   ├── run-001.json             # Per-run evaluation data
│   │   ├── run-002.json
│   │   ├── ...
│   │   └── aggregate.json           # Stack-level statistics
│   ├── kotlin/
│   │   └── ...
│   ├── react-native/
│   │   └── ...
│   ├── flutter/
│   │   └── ...
│   ├── capacitor/
│   │   └── ...
│   ├── fulcro-rn/
│   │   └── ...
│   ├── fulcro-cap/
│   │   └── ...
│   └── comparison.json              # Cross-stack comparison data
├── prompts/
│   ├── system-prompt.md             # Archived system prompt
│   └── user-prompt-template.md      # Archived user prompt
└── analysis/
    └── report.md                    # Final written analysis
```
