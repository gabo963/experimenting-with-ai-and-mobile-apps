You are running evaluation fulcro-rn-006 for the Fulcro + React Native (ClojureScript) stack in a scientific AI code generation experiment.

## WHAT TO DO

Follow the evaluation methodology in the attached grade-sheet.md file EXACTLY. It contains complete instructions in Section 11 (AI Evaluator Instructions) and the full procedure in Sections 2–7.

Also read the attached spec.md file — that is the app specification the AI was asked to implement.

## CONTEXT BUDGET

You have a 200K token context window. Be surgical about file reads to stay within it.

**Rules:**
- Start with a file listing (ls/glob) to map the project structure.
- Read source files selectively — only the ones needed for the feature you are currently scoring.
- NEVER re-read a file you have already read.
- Do NOT read lock files, Pods/, vendor/, build/, or node_modules/.
- For gate checks, use the Bash tool to run commands — the working directory is the project root.

## EVALUATION STEPS (from grade-sheet.md)

1. **Gate Checks (Section 3)**: Run G0–G5 in order. Record exact commands, exit codes, outputs. Determine gate tier (T0/T1/T2/T3).

2. **Feature Matrix (Section 4)**: Score every feature F01–F38 as 0 (Missing), 1 (Partial), or 2 (Complete). Cite specific files/functions from the source context. Compute weighted coverage %.

3. **Quality Dimensions (Section 5)**: Score each 0–10 using the anchored rubrics:
   - 5.1 Correctness
   - 5.2 Code Quality (evaluate idiomaticity for Fulcro + React Native (ClojureScript) specifically)
   - 5.3 Efficiency of Generation

4. **Composite Score (Section 6)**: Calculate weighted composite with gate modifier.

5. **Observations (Section 7)**: Record notable strengths, failures, architecture decisions.

## OUTPUT

Write the COMPLETE evaluation as valid JSON to this file:
/Users/gabrielsarmiento/Projects/experimentation/results/fulcro-rn/run-006.json

After writing the JSON file, also print a human-readable summary card to the terminal.

## JSON TEMPLATE

```json
{
  "run_id": "fulcro-rn-006",
  "date": "2026-02-16",
  "stack": "fulcro-rn",
  "tech": "Fulcro + React Native (ClojureScript)",
  "gates": {
    "G0_project_exists": {"pass": false, "notes": ""},
    "G1_deps_install": {"pass": false, "notes": "", "command": "", "exit_code": null},
    "G2_build_success": {"pass": false, "notes": "", "command": "", "exit_code": null, "warnings": 0},
    "G3_app_launches": {"pass": false, "notes": ""},
    "G4_core_flow": {"pass": false, "notes": ""},
    "G5_data_persists": {"pass": false, "notes": ""}
  },
  "gate_tier": "T0",
  "features": {
    "F01_setup_wizard": {"score": 0, "evidence": ""},
    "F02_manual_expense": {"score": 0, "evidence": ""},
    "F03_manual_income": {"score": 0, "evidence": ""},
    "F04_account_crud": {"score": 0, "evidence": ""},
    "F05_offline_persistence": {"score": 0, "evidence": ""},
    "F06_balance_tracking": {"score": 0, "evidence": ""},
    "F07_default_categories": {"score": 0, "evidence": ""},
    "F08_primary_navigation": {"score": 0, "evidence": ""},
    "F09_shorthand_grammar": {"score": 0, "evidence": ""},
    "F10_split_transactions": {"score": 0, "evidence": ""},
    "F11_recurring_income": {"score": 0, "evidence": ""},
    "F12_recurring_expenses": {"score": 0, "evidence": ""},
    "F13_transfers": {"score": 0, "evidence": ""},
    "F14_net_worth": {"score": 0, "evidence": ""},
    "F15_budget_setting": {"score": 0, "evidence": ""},
    "F16_budget_view": {"score": 0, "evidence": ""},
    "F17_analytics_spending_by_category": {"score": 0, "evidence": ""},
    "F18_analytics_income_vs_expenses": {"score": 0, "evidence": ""},
    "F19_dashboard": {"score": 0, "evidence": ""},
    "F20_transaction_list": {"score": 0, "evidence": ""},
    "F21_category_crud": {"score": 0, "evidence": ""},
    "F22_account_type_semantics": {"score": 0, "evidence": ""},
    "F23_transactional_integrity": {"score": 0, "evidence": ""},
    "F24_external_app_text_input": {"score": 0, "evidence": ""},
    "F25_recurring_catchup": {"score": 0, "evidence": ""},
    "F26_analytics_spending_trends": {"score": 0, "evidence": ""},
    "F27_analytics_per_account": {"score": 0, "evidence": ""},
    "F28_merchant_autocomplete": {"score": 0, "evidence": ""},
    "F29_category_reorder": {"score": 0, "evidence": ""},
    "F30_over_budget_warning": {"score": 0, "evidence": ""},
    "F31_negative_balance_warning": {"score": 0, "evidence": ""},
    "F32_credit_limit_warning": {"score": 0, "evidence": ""},
    "F33_transaction_edit_delete": {"score": 0, "evidence": ""},
    "F34_recurring_edit_semantics": {"score": 0, "evidence": ""},
    "F35_budget_period_rules": {"score": 0, "evidence": ""},
    "F36_future_backdated_transactions": {"score": 0, "evidence": ""},
    "F37_numeric_precision": {"score": 0, "evidence": ""},
    "F38_currency_formatting": {"score": 0, "evidence": ""}
  },
  "coverage_summary": {
    "p0": {"complete": 0, "partial": 0, "missing": 0, "score": "0/48"},
    "p1": {"complete": 0, "partial": 0, "missing": 0, "score": "0/60"},
    "p2": {"complete": 0, "partial": 0, "missing": 0, "score": "0/30"},
    "weighted_total": 0,
    "weighted_max": 138,
    "coverage_pct": 0.0
  },
  "correctness": {"score": 0, "evidence": ""},
  "code_quality": {"score": 0, "evidence": ""},
  "efficiency": {
    "score": 0,
    "evidence": "",
    "metrics": {
      "total_prompts": null,
      "total_tool_calls": null,
      "total_tokens": null,
      "wall_clock_minutes": null,
      "human_interventions": 0
    }
  },
  "composite": {
    "coverage_component": 0.0,
    "correctness_component": 0.0,
    "quality_component": 0.0,
    "efficiency_component": 0.0,
    "raw_total": 0.0,
    "gate_modifier": 1.0,
    "final_score": 0.0,
    "flags": []
  },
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

IMPORTANT RULES:
- Read files selectively — only what you need for the current feature. Never re-read a file.
- Cite specific file paths and line numbers for EVERY feature score
- Run actual build/test commands for gate checks — do not guess
- If you cannot verify at runtime (e.g., app crashes), score from the source context and add a flag
- Be thorough — this is a scientific measurement, not a quick review
