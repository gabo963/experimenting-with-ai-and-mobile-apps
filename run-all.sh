#!/usr/bin/env bash
set -euo pipefail

# ─── Config ───────────────────────────────────────────────────────────────────
SESSION="money-app"
BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
SPEC_FILE="$BASE_DIR/spec.md"

# Each entry: "folder_name|window_name|tech_description"
TECHS=(
  "full-native/swift|native-swift|Swift iOS app. Read ../../spec.md for the complete specification. Build the iOS app using Swift and SwiftUI with local storage (SwiftData or Core Data). This is the iOS side only — ignore Kotlin/Android."
  "full-native/kotlin|native-kotlin|Kotlin Android app. Read ../../spec.md for the complete specification. Build the Android app using Kotlin and Jetpack Compose with local storage (Room). This is the Android side only — ignore Swift/iOS."
  "react-native|react-native|React Native app. Read ../spec.md for the complete specification. Build a cross-platform mobile app using React Native with local storage (e.g. react-native-mmkv or WatermelonDB). Use TypeScript."
  "flutter|flutter|Flutter app. Read ../spec.md for the complete specification. Build a cross-platform mobile app using Flutter/Dart with local storage (e.g. sqflite or Isar)."
  "capacitor|capacitor|Capacitor (Ionic) app. Read ../spec.md for the complete specification. Build a cross-platform mobile app using Capacitor with a web framework of your choice (e.g. React, Vue, or Angular) and local storage (e.g. @capacitor/preferences or SQLite plugin). Use TypeScript."
  "fulcro-react-native|fulcro-rn|Fulcro + React Native app. Read ../spec.md for the complete specification. Build a cross-platform mobile app using Fulcro (ClojureScript) targeting React Native with local storage."
  "fulcro-capacitor|fulcro-cap|Fulcro + Capacitor app. Read ../spec.md for the complete specification. Build a cross-platform mobile app using Fulcro (ClojureScript) targeting Capacitor with local storage."
)

# ─── Shared prompt prefix ─────────────────────────────────────────────────────
PROMPT_PREFIX="You are building a personal money management mobile app. The complete specification is in the file spec.md located in the parent directory (../spec.md). READ THAT FILE FIRST — it contains the full data model, features, UI guidelines, edge cases, and out-of-scope items. Follow it precisely.

Your task: Initialize the project, set up the folder structure, implement the data model, and build out all features described in the spec. Start from scratch in the current directory."

# ─── Preflight ────────────────────────────────────────────────────────────────
if [[ ! -f "$SPEC_FILE" ]]; then
  echo "ERROR: spec.md not found at $SPEC_FILE"
  exit 1
fi

tmux kill-session -t "$SESSION" 2>/dev/null || true

# ─── Create tmux session ─────────────────────────────────────────────────────
FIRST=true
for entry in "${TECHS[@]}"; do
  IFS='|' read -r folder window_name tech_desc <<< "$entry"

  WORK_DIR="$BASE_DIR/$folder"
  FULL_PROMPT="$PROMPT_PREFIX

Technology: $tech_desc"

  if $FIRST; then
    tmux new-session -d -s "$SESSION" -n "$window_name" -c "$WORK_DIR"
    FIRST=false
  else
    tmux new-window -t "$SESSION" -n "$window_name" -c "$WORK_DIR"
  fi

  tmux send-keys -t "$SESSION:$window_name" "opencode --prompt $(printf '%q' "$FULL_PROMPT")" Enter
done

echo "✓ Launched $SESSION with ${#TECHS[@]} windows"
echo ""
echo "Attach with:  tmux attach -t $SESSION"
echo "Switch windows:  Ctrl-b + 0-6  or  Ctrl-b + n/p"
echo "List windows:    Ctrl-b + w"
