#!/usr/bin/env bash
set -euo pipefail

# ─── evaluate-run.sh ──────────────────────────────────────────────────────────
# Launches parallel AI evaluations of built projects using the grade-sheet rubric.
# Each stack gets its own tmux window running opencode in headless mode.
#
# Usage:
#   ./evaluate-run.sh                                    # Auto-detect next run number
#   ./evaluate-run.sh --run 001                          # Specific run number
#   ./evaluate-run.sh --run 001 --stacks swift,flutter   # Specific stacks only
#   ./evaluate-run.sh --run 001 --model anthropic/claude-sonnet-4-20250514  # Override eval model
#
# Prerequisites:
#   - opencode installed and configured
#   - Project builds completed (run-all.sh has been run)
#   - spec.md and grade-sheet.md exist in the base directory
# ──────────────────────────────────────────────────────────────────────────────

BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
SPEC_FILE="$BASE_DIR/spec.md"
GRADE_SHEET="$BASE_DIR/grade-sheet.md"
RESULTS_DIR="$BASE_DIR/results"

# ─── Stack definitions ────────────────────────────────────────────────────────
# Format: "project_dir|result_id|window_name|tech_name"
TECHS=(
  "full-native/swift|swift|eval-swift|Swift + SwiftUI (iOS)"
  "full-native/kotlin|kotlin|eval-kotlin|Kotlin + Jetpack Compose (Android)"
  "react-native|react-native|eval-rn|React Native (TypeScript)"
  "flutter|flutter|eval-flutter|Flutter (Dart)"
  "capacitor|capacitor|eval-cap|Capacitor / Ionic (TypeScript)"
  "fulcro-react-native|fulcro-rn|eval-fulcro-rn|Fulcro + React Native (ClojureScript)"
  "fulcro-capacitor|fulcro-cap|eval-fulcro-cap|Fulcro + Capacitor (ClojureScript)"
)

# ─── Source context limits ────────────────────────────────────────────────────
# ~100K tokens.  With spec + grade-sheet + prompt (~17K) and system overhead
# (~10K) the initial context stays ≤ 130K, leaving ~70K for conversation.
MAX_SOURCE_BYTES=400000

# ─── Generate consolidated source context ─────────────────────────────────────
# Creates a single markdown file containing the project's file tree, config
# files, and all source code.  Attached to the evaluator via -f so the AI
# doesn't need to Read files individually (saving massive token overhead).
generate_source_context() {
  local work_dir="$1"
  local result_id="$2"
  local output_file="$3"
  local max_bytes="${4:-$MAX_SOURCE_BYTES}"

  {
    echo "# Source Context: ${result_id}"
    echo ""
    echo "> This file contains the project's source code for evaluation."
    echo "> Use it for feature scoring and code quality assessment."
    echo "> Only use the Read tool for files not included here."
    echo ""

    # ── Compact file tree ──
    echo "## Project Structure"
    echo '```'
    if command -v tree >/dev/null 2>&1; then
      (cd "$work_dir" && tree \
        -I "node_modules|Pods|vendor|build|DerivedData|.gradle|.dart_tool|dist|www|.git|.bundle|xcuserdata|.cxx|__pycache__" \
        --dirsfirst -L 4 2>/dev/null) \
      || (cd "$work_dir" && find . -maxdepth 4 \
            -not -path "*/node_modules/*" -not -path "*/Pods/*" \
            -not -path "*/vendor/*" -not -path "*/build/*" \
            -not -path "*/.gradle/*" -not -path "*/.dart_tool/*" \
            -not -path "*/.git/*" -not -path "*/DerivedData/*" | sort)
    else
      (cd "$work_dir" && find . -maxdepth 4 \
        -not -path "*/node_modules/*" -not -path "*/Pods/*" \
        -not -path "*/vendor/*"       -not -path "*/build/*" \
        -not -path "*/.gradle/*"      -not -path "*/.dart_tool/*" \
        -not -path "*/.git/*"         -not -path "*/DerivedData/*" \
        -not -path "*/dist/*"         -not -path "*/www/*" \
        -not -path "*/.bundle/*"      -not -path "*/xcuserdata/*" | sort)
    fi
    echo '```'
    echo ""

    # ── Key config files (small, important for evaluation context) ──
    echo "## Configuration Files"
    echo ""
    for cfg in package.json tsconfig.json app.json pubspec.yaml \
               build.gradle.kts build.gradle settings.gradle.kts \
               Podfile Cargo.toml shadow-cljs.edn deps.edn \
               babel.config.js metro.config.js capacitor.config.ts \
               ionic.config.json angular.json; do
      local cfg_path="$work_dir/$cfg"
      if [[ -f "$cfg_path" ]]; then
        local fsize
        fsize=$(wc -c < "$cfg_path" | tr -d ' ')
        # Skip anything over 50 KB (likely a lock file or generated blob)
        if [[ "$fsize" -le 50000 ]]; then
          echo "### $cfg"
          echo '```'
          cat "$cfg_path"
          echo '```'
          echo ""
        fi
      fi
    done

    # ── Source code ──
    echo "## Source Code"
    echo ""

    local -a source_files=()
    while IFS= read -r -d '' f; do
      source_files+=("$f")
    done < <(find "$work_dir" -type f \
      \( -name "*.swift" -o -name "*.kt" -o -name "*.ts" -o -name "*.tsx" \
         -o -name "*.js" -o -name "*.jsx" -o -name "*.dart" \
         -o -name "*.cljs" -o -name "*.cljc" -o -name "*.vue" \
         -o -name "*.css" -o -name "*.scss" -o -name "*.html" \) \
      -not -path "*/node_modules/*" -not -path "*/Pods/*" \
      -not -path "*/vendor/*"       -not -path "*/build/*" \
      -not -path "*/.gradle/*"      -not -path "*/.dart_tool/*" \
      -not -path "*/.git/*"         -not -path "*/DerivedData/*" \
      -not -path "*/dist/*"         -not -path "*/www/*" \
      -not -path "*/__tests__/*"    -not -path "*/.build/*" \
      -not -path "*/xcuserdata/*"   -not -path "*/.angular/*" \
      -not -name "*.d.ts" -not -name "*.min.js" -not -name "*.bundle.js" \
      -print0 2>/dev/null | sort -z)

    for f in "${source_files[@]}"; do
      local relpath="${f#$work_dir/}"
      local ext="${f##*.}"
      local lang="$ext"
      case "$ext" in
        ts|tsx)   lang="typescript" ;;
        js|jsx)   lang="javascript" ;;
        kt)       lang="kotlin" ;;
        dart)     lang="dart" ;;
        swift)    lang="swift" ;;
        cljs|cljc) lang="clojure" ;;
        css|scss) lang="css" ;;
        html)     lang="html" ;;
      esac

      echo "### $relpath"
      echo "\`\`\`$lang"
      cat "$f"
      echo "\`\`\`"
      echo ""
    done
  } > "$output_file"

  # Enforce size limit — truncate and warn if over budget
  local actual_size
  actual_size=$(wc -c < "$output_file" | tr -d ' ')

  if [[ "$actual_size" -gt "$max_bytes" ]]; then
    echo "  ⚠  Source context for $result_id is ${actual_size} bytes (limit: ${max_bytes}). Truncating."
    head -c "$max_bytes" "$output_file" > "${output_file}.tmp"
    {
      echo ""
      echo ""
      echo "--- SOURCE CONTEXT TRUNCATED (${actual_size} > ${max_bytes} bytes) ---"
      echo "Not all source files are shown above."
      echo "Use the Read tool to examine any remaining files."
    } >> "${output_file}.tmp"
    mv "${output_file}.tmp" "$output_file"
  fi
}

# ─── Ensure .ignore exists in a project ───────────────────────────────────────
# opencode's glob/grep/list tools respect .gitignore and .ignore.
# This keeps multi-megabyte directories (Pods, .gradle, vendor gems) out
# of file listings so the evaluator never tries to read them.
ensure_project_ignore() {
  local work_dir="$1"
  local ignore_file="$work_dir/.ignore"

  # Don't overwrite a hand-written .ignore
  [[ -f "$ignore_file" ]] && return 0

  cat > "$ignore_file" <<'IGNORE'
# Auto-generated by evaluate-run.sh
_source-context.md

# iOS
ios/Pods/
ios/build/
DerivedData/
*.xcworkspacedata
*.pbxproj

# Android
android/app/build/
android/.gradle/
.gradle/
.cxx/

# Ruby / CocoaPods
vendor/
Gemfile.lock

# JS / TS
node_modules/
package-lock.json
yarn.lock
pnpm-lock.yaml

# Flutter
.dart_tool/
.flutter-plugins
.flutter-plugins-dependencies

# Build artifacts
build/
dist/
www/
.next/
.angular/

# Binary / large generated files
*.gem
*.jar
*.o
*.bin
*.bundle
IGNORE
}

# The oh-my-opencode plugin's system prompt + MCP tools consume ~183K of the
# 200K context window, leaving no room for evaluation.  A project-level config
# overrides the global plugin list so evaluations run with built-in tools only
# (Read, Bash, Write, Glob, Grep — everything the evaluator needs).
ensure_eval_config() {
  local work_dir="$1"
  local cfg_dir="$work_dir/.opencode"
  local cfg_file="$cfg_dir/opencode.json"

  [[ -f "$cfg_file" ]] && return 0

  mkdir -p "$cfg_dir"
  cat > "$cfg_file" <<'OCFG'
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": []
}
OCFG
}

# ─── Parse arguments ──────────────────────────────────────────────────────────
RUN_NUM=""
STACKS_FILTER=""
EVAL_MODEL="openai/gpt-5.2"

while [[ $# -gt 0 ]]; do
  case $1 in
    --run)    RUN_NUM="$2"; shift 2 ;;
    --stacks) STACKS_FILTER="$2"; shift 2 ;;
    --model)  EVAL_MODEL="$2"; shift 2 ;;
    -h|--help)
      cat <<EOF
Usage: $(basename "$0") [OPTIONS]

Launches parallel AI evaluations of built projects using grade-sheet.md.

Options:
  --run NNN        Run number (auto-increments if omitted)
  --stacks LIST    Comma-separated stack IDs to evaluate (default: all)
                   Valid IDs: swift, kotlin, react-native, flutter,
                              capacitor, fulcro-rn, fulcro-cap
  --model MODEL    Override evaluator model (e.g. anthropic/claude-sonnet-4-20250514)
  -h, --help       Show this help

Examples:
  $(basename "$0")                              # Evaluate all stacks, auto run number
  $(basename "$0") --run 002                    # Re-evaluate as run 002
  $(basename "$0") --stacks swift,flutter       # Only evaluate two stacks
  $(basename "$0") --model anthropic/claude-sonnet-4-20250514  # Use specific eval model
EOF
      exit 0
      ;;
    *) echo "Unknown option: $1. Use --help for usage."; exit 1 ;;
  esac
done

# ─── Preflight checks ────────────────────────────────────────────────────────
for f in "$SPEC_FILE" "$GRADE_SHEET"; do
  if [[ ! -f "$f" ]]; then
    echo "ERROR: Required file not found: $f"
    exit 1
  fi
done

command -v opencode >/dev/null 2>&1 || { echo "ERROR: opencode not found in PATH"; exit 1; }
command -v tmux >/dev/null 2>&1    || { echo "ERROR: tmux not found in PATH"; exit 1; }

# ─── Auto-detect run number ──────────────────────────────────────────────────
if [[ -z "$RUN_NUM" ]]; then
  LAST=$(find "$RESULTS_DIR" -name "run-*.json" 2>/dev/null \
    | sed 's/.*run-\([0-9]*\)\.json/\1/' \
    | sort -rn | head -1 || echo "0")
  RUN_NUM=$(printf "%03d" $(( 10#${LAST:-0} + 1 )))
fi

RUN_NUM=$(printf "%03d" "$((10#$RUN_NUM))")  # Normalize to 3 digits
SESSION="eval-run-${RUN_NUM}"

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  EVALUATION RUN: ${RUN_NUM}"
echo "  Date: $(date '+%Y-%m-%d %H:%M')"
if [[ -n "$EVAL_MODEL" ]]; then
  echo "  Model override: ${EVAL_MODEL}"
fi
echo "═══════════════════════════════════════════════════════════"
echo ""

# ─── Create results directories ──────────────────────────────────────────────
for entry in "${TECHS[@]}"; do
  IFS='|' read -r _ result_id _ _ <<< "$entry"
  mkdir -p "$RESULTS_DIR/$result_id"
done

# Store prompt files alongside results (temp dir won't work — tmux send-keys is
# non-blocking, so the script exits and the EXIT trap deletes the files before
# opencode can read them).
PROMPT_DIR="$RESULTS_DIR/.prompts/run-${RUN_NUM}"
mkdir -p "$PROMPT_DIR"

# ─── Build evaluator prompt file per stack ────────────────────────────────────
build_prompt_file() {
  local tech_name="$1"
  local result_id="$2"
  local output_file="$3"
  local prompt_file="$4"

  cat > "$prompt_file" <<PROMPT
You are running evaluation ${result_id}-${RUN_NUM} for the ${tech_name} stack in a scientific AI code generation experiment.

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
   - 5.2 Code Quality (evaluate idiomaticity for ${tech_name} specifically)
   - 5.3 Efficiency of Generation

4. **Composite Score (Section 6)**: Calculate weighted composite with gate modifier.

5. **Observations (Section 7)**: Record notable strengths, failures, architecture decisions.

## OUTPUT

Write the COMPLETE evaluation as valid JSON to this file:
${output_file}

After writing the JSON file, also print a human-readable summary card to the terminal.

## JSON TEMPLATE

\`\`\`json
{
  "run_id": "${result_id}-${RUN_NUM}",
  "date": "$(date '+%Y-%m-%d')",
  "stack": "${result_id}",
  "tech": "${tech_name}",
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
\`\`\`

IMPORTANT RULES:
- Read files selectively — only what you need for the current feature. Never re-read a file.
- Cite specific file paths and line numbers for EVERY feature score
- Run actual build/test commands for gate checks — do not guess
- If you cannot verify at runtime (e.g., app crashes), score from the source context and add a flag
- Be thorough — this is a scientific measurement, not a quick review
PROMPT
}

# ─── Kill existing evaluation session ─────────────────────────────────────────
tmux kill-session -t "$SESSION" 2>/dev/null || true

# ─── Launch evaluations in tmux ───────────────────────────────────────────────
FIRST=true
LAUNCHED=0

for entry in "${TECHS[@]}"; do
  IFS='|' read -r project_dir result_id window_name tech_name <<< "$entry"

  # Apply stack filter if provided
  if [[ -n "$STACKS_FILTER" ]]; then
    if ! echo ",$STACKS_FILTER," | grep -q ",$result_id,"; then
      continue
    fi
  fi

  WORK_DIR="$BASE_DIR/$project_dir"
  OUTPUT_FILE="$RESULTS_DIR/$result_id/run-${RUN_NUM}.json"

  # Check project directory exists and has files
  if [[ ! -d "$WORK_DIR" ]]; then
    echo "  ⚠  Skipping $result_id: directory not found at $project_dir/"
    continue
  fi

  FILE_COUNT=$(find "$WORK_DIR" -maxdepth 8 -type f \( -name "*.swift" -o -name "*.kt" -o -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.dart" -o -name "*.cljs" -o -name "*.cljc" \) -not -path "*/node_modules/*" -not -path "*/.gradle/*" -not -path "*/build/*" 2>/dev/null | head -5 | wc -l | tr -d ' ') || true
  if [[ "$FILE_COUNT" -eq 0 ]]; then
    echo "  ⚠  Skipping $result_id: no source files found in $project_dir/"
    continue
  fi

  ensure_project_ignore "$WORK_DIR"
  ensure_eval_config "$WORK_DIR"

  PROMPT_FILE="$PROMPT_DIR/eval-${result_id}.md"
  build_prompt_file "$tech_name" "$result_id" "$OUTPUT_FILE" "$PROMPT_FILE"

  OC_CMD="OPENCODE_CONFIG_CONTENT='{\"plugin\":[]}' opencode run"
  OC_CMD="$OC_CMD -f $(printf '%q' "$GRADE_SHEET")"
  OC_CMD="$OC_CMD -f $(printf '%q' "$SPEC_FILE")"
  OC_CMD="$OC_CMD -f $(printf '%q' "$PROMPT_FILE")"
  OC_CMD="$OC_CMD --dir $(printf '%q' "$WORK_DIR")"
  OC_CMD="$OC_CMD --title $(printf '%q' "eval-${result_id}-${RUN_NUM}")"

  if [[ -n "$EVAL_MODEL" ]]; then
    OC_CMD="$OC_CMD --model $(printf '%q' "$EVAL_MODEL")"
  fi

  OC_CMD="$OC_CMD $(printf '%q' "Read the attached evaluate prompt file (eval-${result_id}.md) and follow its instructions exactly. The grade-sheet.md and spec.md are also attached for reference.")"

  # Create tmux window
  if $FIRST; then
    tmux new-session -d -s "$SESSION" -n "$window_name" -c "$WORK_DIR"
    FIRST=false
  else
    tmux new-window -t "$SESSION" -n "$window_name" -c "$WORK_DIR"
  fi

  # Send the command; exit the shell when opencode finishes so the tmux window closes
  tmux send-keys -t "$SESSION:$window_name" "$OC_CMD; exit" Enter

  LAUNCHED=$((LAUNCHED + 1))
  echo "  ✓  $result_id → results/$result_id/run-${RUN_NUM}.json"
done

# ─── Summary ──────────────────────────────────────────────────────────────────
if [[ $LAUNCHED -eq 0 ]]; then
  echo ""
  echo "ERROR: No stacks were launched."
  echo "  Check --stacks filter or verify project directories have source files."
  tmux kill-session -t "$SESSION" 2>/dev/null || true
  exit 1
fi

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  ✓ Launched $LAUNCHED evaluations"
echo ""
echo "  tmux session:   $SESSION"
echo "  Attach:         tmux attach -t $SESSION"
echo "  Switch windows: Ctrl-b + n/p  or  Ctrl-b + w"
echo "  List windows:   Ctrl-b + w"
echo ""
echo "  Results will be written to:"
echo "    $RESULTS_DIR/{stack}/run-${RUN_NUM}.json"
echo ""
echo "  After all evaluations complete, run:"
echo "    python3 aggregate-results.py --run ${RUN_NUM}"
echo "═══════════════════════════════════════════════════════════"
