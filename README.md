# AI Code Generation Across 7 Mobile Stacks

The same app spec. Seven technology stacks. No human intervention. What happens?

---

## What is this?

A structured experiment in AI-assisted mobile development. One detailed, technology-agnostic specification for a personal money management app was handed to an AI coding agent ([opencode](https://opencode.ai/) with the [oh-my-opencode](https://github.com/OhMyCodeAI/oh-my-opencode) plugin) across seven different mobile stacks. Each stack ran 4–6 independent times under identical conditions. The generated code was then graded by a separate AI evaluator using a structured rubric.

The question: which technology stacks does AI code generation handle best, and where is the gap between "code that looks right" and "code that actually works" widest?

The short answer: web tech wins the automated eval, native platforms produce better UX, and almost nothing is statistically significant at these sample sizes.

---

## Prerequisites

To run this experiment yourself:

- **[opencode](https://opencode.ai/)** — the AI coding agent used for both generation and evaluation. Runs in the terminal and drives the entire autonomous workflow.
- **[oh-my-opencode](https://github.com/OhMyCodeAI/oh-my-opencode)** — the plugin used during generation for enhanced tool capabilities. It's disabled during evaluation runs to preserve context window budget.
- **[tmux](https://github.com/tmux/tmux)** — both scripts use tmux to run all stacks in parallel windows. Required.
- **The evaluator model** defaults to `openai/gpt-5.2` but can be overridden with `--model` (see usage below).

---

## The App

A single-user, offline-first personal money management application. Core features:

- Quick expense entry with a structured shorthand grammar
- Income tracking with recurring automation
- Multi-account management (cash, checking, savings, credit cards)
- Category-based budgeting with monthly limits
- Spending analytics and trends visualization
- All data stored locally — zero network connectivity required

The full spec (`spec.md`) defines 38 features across three priority tiers (P0 critical, P1 important, P2 nice-to-have), a complete data model with entities for accounts, transactions, line items, categories, budgets, and recurring rules, plus behavioral semantics for edge cases like split transactions, credit card balance tracking, and future-dated entries.

---

## Technologies Under Test

| ID | Stack | Language | Platform | Category |
|----|-------|----------|----------|----------|
| `swift` | Swift + SwiftUI | Swift | iOS native | Native |
| `kotlin` | Kotlin + Jetpack Compose | Kotlin | Android native | Native |
| `react-native` | React Native | TypeScript | Cross-platform | JS/TS cross-platform |
| `flutter` | Flutter | Dart | Cross-platform | Non-JS cross-platform |
| `capacitor` | Capacitor / Ionic | TypeScript | Cross-platform (web) | Web-based cross-platform |
| `fulcro-rn` | Fulcro + React Native | ClojureScript | Cross-platform | Niche / functional |
| `fulcro-cap` | Fulcro + Capacitor | ClojureScript | Cross-platform | Niche / functional |

The stacks cover the major axes of mobile development:

- **Full native** (Swift, Kotlin) — platform-specific languages and frameworks, one app per OS
- **Mainstream cross-platform** (React Native, Flutter) — single codebase, native rendering
- **Web-based cross-platform** (Capacitor) — web technologies wrapped in a native shell
- **Niche / functional** (Fulcro + RN, Fulcro + Capacitor) — ClojureScript with Fulcro's data-driven architecture, targeting both React Native and Capacitor runtimes

---

## How It Works

### Generation: `run-all.sh`

`run-all.sh` creates a tmux session called `money-app` with 7 windows — one per stack — and launches them all simultaneously. Each window runs an independent opencode session pointed at the same `spec.md` but with a stack-specific technology prompt.

For each stack:

1. A tmux window is created with the working directory set to the stack's project folder
2. opencode is launched with a prompt: *"Read spec.md, initialize the project from scratch, set up the folder structure, implement the data model, and build out all features"*
3. A technology-specific instruction tells the AI which language, framework, and storage layer to use (e.g., "Swift iOS app using SwiftUI with SwiftData" or "React Native with TypeScript")
4. The AI works autonomously — it reads the spec, creates the project, implements the data model, and builds all features with no human intervention

All 7 stacks run concurrently. Each is an independent session starting from an empty directory with no knowledge of the other stacks.

```sh
# Generate all stacks
./run-all.sh
```

### Evaluation: `evaluate-run.sh`

After generation completes, `evaluate-run.sh` launches parallel AI evaluators (one per stack, also in tmux windows). The script auto-detects the next run number, or you can specify one with `--run NNN`. You can also filter to specific stacks with `--stacks`.

For each stack, before launching the evaluator, the script:

1. Generates a **source context file** — a consolidated markdown containing the project tree, config files, and all source code, capped at ~400KB (~100K tokens)
2. Creates a `.ignore` file so the evaluator skips `node_modules`, `Pods`, build directories, and other noise
3. **Disables oh-my-opencode plugins** for the eval session — they'd consume too much of the context window
4. Builds a detailed evaluator prompt with the JSON output template for structured results
5. Launches opencode in a tmux window with the grade sheet, spec, and source context attached via `-f` flags

Each evaluator then follows a structured procedure:

1. **Gate checks** (G0–G5): Does the project exist? Do dependencies install? Does it build? Does the app launch? Can the core flow run? Does data persist? These determine a gate tier (T0–T3).
2. **Feature matrix** (F01–F38): Every feature scored as 0 (missing), 1 (partial), or 2 (complete), with file/function citations.
3. **Quality dimensions**: Correctness (0–10), code quality/idiomaticity (0–10), and efficiency of generation (0–10).
4. **Composite score**: Weighted combination of coverage (55%), code quality (20%), correctness (15%), and efficiency (10%), with a gate modifier that penalizes code that doesn't build.

Results are written to `results/{stack}/run-{NNN}.json`.

```sh
# Evaluate all stacks (auto-detects run number)
./evaluate-run.sh

# Evaluate specific stacks only
./evaluate-run.sh --stacks swift,flutter

# Use a different evaluator model
./evaluate-run.sh --model anthropic/claude-sonnet-4-20250514
```

### Aggregation: `aggregate-results.py`

The aggregation script collects all JSON result files across stacks and runs, computes per-stack statistics (mean, SD, median, 95% CI), and performs pairwise comparisons using Mann-Whitney U tests with Holm correction for multiple comparisons.

```sh
python3 aggregate-results.py
```

---

## Results

### Cross-Stack Comparison

| Stack | N | Composite | Coverage | Correctness | Quality | Efficiency | Build% | T3% | Reliability |
|-------|---|-----------|----------|-------------|---------|------------|--------|-----|-------------|
| **Capacitor** | 4 | **70.2** ±21.9 | 89.9% | 6.8 | 7.0 | 6.0 | 75% | 25% | UNRELIABLE (CV 0.31) |
| **Swift** | 5 | 44.3 ±22.8 | 81.0% | 5.6 | 6.6 | 5.4 | 20% | 0% | UNRELIABLE (CV 0.51) |
| **Flutter** | 5 | 44.2 ±21.7 | 86.1% | 4.8 | 6.4 | 4.4 | 20% | 20% | UNRELIABLE (CV 0.49) |
| **Kotlin** | 6 | 35.5 ±2.3 | 81.0% | 5.3 | 6.5 | 5.3 | 0% | 0% | consistent (CV 0.06) |
| **Fulcro-RN** | 5 | 19.4 ±17.8 | 46.5% | 2.8 | 2.8 | 3.4 | 0% | 0% | UNRELIABLE (CV 0.92) |
| **Fulcro-Cap** | 5 | 13.2 ±18.3 | 31.0% | 1.8 | 2.0 | 2.6 | 0% | 0% | UNRELIABLE (CV 1.39) |
| **React Native** | 4 | 9.7 ±19.5 | 22.6% | 1.5 | 1.8 | 1.2 | 0% | 0% | UNRELIABLE (CV 2.01) |

### Per-Stack Detail

#### Capacitor (N=4)

| Metric | Mean | SD | Median | 95% CI | Min | Max |
|--------|------|----|--------|--------|-----|-----|
| Coverage % | 89.9 | 4.0 | 89.9 | [86.0, 93.7] | 85.5 | 94.2 |
| Correctness | 6.8 | 0.5 | 7.0 | [6.3, 7.2] | 6.0 | 7.0 |
| Code Quality | 7.0 | 0.0 | 7.0 | [7.0, 7.0] | 7.0 | 7.0 |
| Efficiency | 6.0 | 1.2 | 6.0 | [4.9, 7.1] | 5.0 | 7.0 |
| Composite | 70.2 | 21.9 | 79.9 | [48.7, 91.6] | 37.5 | 83.3 |

Build success: 75% | T3 (fully functional): 25%

> "Did not want to work, for some reason opencode took forever to do it!"

The automated evaluator loved the code that was produced — when it worked. The lived experience was frustrating. This suggests the AI generated high-quality Ionic/TypeScript code but the DX of getting it running was painful. The 75% build rate (highest of all stacks) contradicts "did not want to work" — it may have been slow and annoying to get there, but once built, it was the most complete implementation.

---

#### Swift (N=5)

| Metric | Mean | SD | Median | 95% CI | Min | Max |
|--------|------|----|--------|--------|-----|-----|
| Coverage % | 81.0 | 8.3 | 78.3 | [73.7, 88.3] | 75.4 | 95.7 |
| Correctness | 5.6 | 0.9 | 5.0 | [4.8, 6.4] | 5.0 | 7.0 |
| Code Quality | 6.6 | 0.5 | 7.0 | [6.1, 7.1] | 6.0 | 7.0 |
| Efficiency | 5.4 | 1.5 | 5.0 | [4.1, 6.7] | 4.0 | 8.0 |
| Composite | 44.3 | 22.8 | 34.7 | [24.3, 64.3] | 33.0 | 85.1 |

Build success: 20% | T3 (fully functional): 0%

> "Did not need any touchups — it just worked as written. Missing the plan payment feature. Feels very very responsive and nice, it's definitely the local programming language. All of the controls, the graphs, everything feels very Apple."

The native UX advantage is real. Swift/SwiftUI produced the most polished-feeling app. The low build rate in eval is likely the evaluator's strictness around Xcode toolchain issues rather than code quality problems, since it "just worked" in practice.

---

#### Flutter (N=5)

| Metric | Mean | SD | Median | 95% CI | Min | Max |
|--------|------|----|--------|--------|-----|-----|
| Coverage % | 86.1 | 4.5 | 86.2 | [82.2, 90.0] | 79.0 | 90.6 |
| Correctness | 4.8 | 2.2 | 5.0 | [2.9, 6.7] | 2.0 | 8.0 |
| Code Quality | 6.4 | 0.5 | 6.0 | [5.9, 6.9] | 6.0 | 7.0 |
| Efficiency | 4.4 | 2.6 | 5.0 | [2.1, 6.7] | 0.0 | 7.0 |
| Composite | 44.2 | 21.7 | 35.8 | [25.1, 63.2] | 32.2 | 82.8 |

Build success: 20% | T3 (fully functional): 20%

> "Looks okay! Nice that it runs on Apple, is not as native but still works. It has some problems but in general it ran all right."

Flutter produced the most complete feature set on average and was the only stack where the evaluator found a fully functional end-to-end flow (T3). The "not as native" observation aligns with the cross-platform trade-off. Solid middle ground.

---

#### Kotlin (N=6)

| Metric | Mean | SD | Median | 95% CI | Min | Max |
|--------|------|----|--------|--------|-----|-----|
| Coverage % | 81.0 | 4.0 | 80.1 | [77.8, 84.3] | 76.8 | 87.0 |
| Correctness | 5.3 | 1.2 | 5.5 | [4.4, 6.3] | 4.0 | 7.0 |
| Code Quality | 6.5 | 0.5 | 6.5 | [6.1, 6.9] | 6.0 | 7.0 |
| Efficiency | 5.3 | 0.8 | 5.0 | [4.7, 6.0] | 5.0 | 7.0 |
| Composite | 35.5 | 2.3 | 34.8 | [33.6, 37.3] | 32.8 | 39.7 |

Build success: 0% | T3 (fully functional): 0%

> "Android emulator is sooooo slow, it's annoying. It works, also very androidy. Does not feel as native to Android as Swift to Apple!"

Kotlin produced reliably decent code every time but never cleared the build gate — the Jetpack Compose / Gradle toolchain is harder for AI to get right than SwiftUI. The observation that it feels "less native to Android than Swift to Apple" is interesting: the AI's Kotlin idioms aren't as strong as its Swift idioms. With human build intervention, this would likely be Tier 1.

---

#### Fulcro + React Native (N=5)

| Metric | Mean | SD | Median | 95% CI | Min | Max |
|--------|------|----|--------|--------|-----|-----|
| Coverage % | 46.5 | 42.5 | 73.9 | [9.2, 83.8] | 0.0 | 81.2 |
| Correctness | 2.8 | 2.7 | 4.0 | [0.4, 5.2] | 0.0 | 6.0 |
| Code Quality | 2.8 | 2.6 | 4.0 | [0.5, 5.1] | 0.0 | 5.0 |
| Efficiency | 3.4 | 3.2 | 5.0 | [0.6, 6.2] | 0.0 | 7.0 |
| Composite | 19.4 | 17.8 | 30.8 | [3.8, 35.0] | 0.0 | 35.3 |

Build success: 0% | T3 (fully functional): 0%

> "Was very fast to finish. Shadow compile was failing but AI could see the issue and fix itself — it did not do that on React Native. Expo is slow but honestly opencode handled most of it, it saw errors and fixed them as they occurred. Took longer to startup, more processes involved. Needs more love, it's not really working. Ionic app looks good though — looks like it's more an issue of getting shadow and expo and metro working."

The ClojureScript + React Native toolchain is the bottleneck, not the code quality. When shadow-cljs compiled, the output was surprisingly good. The AI's ability to self-correct shadow-cljs errors (but not React Native ones) is a notable observation. The multi-process setup (shadow-cljs -> metro -> expo) creates too many failure points.

---

#### Fulcro + Capacitor (N=5)

| Metric | Mean | SD | Median | 95% CI | Min | Max |
|--------|------|----|--------|--------|-----|-----|
| Coverage % | 31.0 | 42.6 | 0.0 | [-6.3, 68.4] | 0.0 | 82.6 |
| Correctness | 1.8 | 3.0 | 0.0 | [-0.9, 4.5] | 0.0 | 7.0 |
| Code Quality | 2.0 | 2.8 | 0.0 | [-0.5, 4.5] | 0.0 | 6.0 |
| Efficiency | 2.6 | 3.6 | 0.0 | [-0.5, 5.7] | 0.0 | 7.0 |
| Composite | 13.2 | 18.3 | 0.0 | [-2.9, 29.2] | 0.0 | 37.5 |

Build success: 0% | T3 (fully functional): 0%

> "Started easily but was busted, could not move on from currency selection."

Same toolchain challenges as Fulcro-RN but with Capacitor's own quirks layered on top. The "currency selection" blocker suggests a runtime state management issue — the code is there but the app can't navigate past the setup wizard. Feast or famine: two runs scored above 37, three scored zero.

---

#### React Native (N=4)

| Metric | Mean | SD | Median | 95% CI | Min | Max |
|--------|------|----|--------|--------|-----|-----|
| Coverage % | 22.6 | 45.3 | 0.0 | [-21.7, 67.0] | 0.0 | 90.6 |
| Correctness | 1.5 | 3.0 | 0.0 | [-1.4, 4.4] | 0.0 | 6.0 |
| Code Quality | 1.8 | 3.5 | 0.0 | [-1.7, 5.2] | 0.0 | 7.0 |
| Efficiency | 1.2 | 2.5 | 0.0 | [-1.2, 3.7] | 0.0 | 5.0 |
| Composite | 9.7 | 19.5 | 0.0 | [-9.3, 28.8] | 0.0 | 38.9 |

Build success: 0% | T3 (fully functional): 0%

> "Was one of the fastest, very easy to use on the app. Needed troubleshooting (also with AI) to make it work."

Massive disconnect between lived experience ("one of the fastest, very easy to use") and the evaluator's scores (worst overall). The likely explanation: the one successful run (scoring 38.9) was gotten working with manual troubleshooting. The other 3 runs scored zero — metro bundler, native module linking, or Expo configuration failed silently. React Native's toolchain requires human judgment at failure points the AI can't recover from autonomously. "Needed troubleshooting" is the key phrase.

---

## Analysis

### Eval scores vs. reality

The biggest story is the disconnect between automated evaluation and hands-on experience:

| Stack | Evaluator Rank | Hands-On Feel | Explanation |
|-------|----------------|---------------|-------------|
| **Capacitor** | 1st (70.2) | Frustrating, slow | AI wrote great code; the toolchain was painful to work with |
| **Swift** | 2nd (44.3) | Best UX, "just worked" | Low build rate is likely evaluator toolchain issues, not code issues |
| **Flutter** | 3rd (44.2) | Decent, not native | Most complete feature set; only stack reaching T3 |
| **Kotlin** | 4th (35.5) | Works, slow emulator | Most consistent code, but Gradle never cooperated with the evaluator |
| **React Native** | Last (9.7) | Fast, easy to use | The one good run needed human troubleshooting; evaluator had no such help |
| **Fulcro-RN** | 5th (19.4) | Promising but broken | AI self-corrected ClojureScript errors impressively; multi-process stack too fragile |
| **Fulcro-Cap** | 6th (13.2) | DOA | Couldn't get past the setup wizard |

### Three tiers

**Tier 1 — AI can ship this (sometimes):** Capacitor, Swift, Flutter. These stacks produced working or near-working apps with high feature coverage. The AI understands these ecosystems well enough to generate production-adjacent code.

**Tier 2 — Good code, can't run it:** Kotlin. Consistently excellent code quality and coverage, but the Gradle/Android build system defeated the AI every single time. With human build intervention, this would likely be Tier 1.

**Tier 3 — Coin flip:** React Native, Fulcro-RN, Fulcro-Cap. Binary outcomes — either a decent app or complete failure. These stacks have toolchain complexity the AI can't reliably navigate.

### Why Capacitor won

Capacitor's dominance makes sense when you think about what AI models have been trained on:

1. TypeScript/web is the most represented stack in training data — more StackOverflow answers, more GitHub repos, more tutorials
2. Web build toolchains are simpler — no native bridges, no Xcode signing, no Gradle dependency resolution
3. Ionic components are self-contained — no platform-specific rendering quirks
4. The evaluator could actually build it — 75% build rate means the gate modifier didn't crush the score

### Why React Native ranked last (but felt good)

React Native's last-place finish despite positive hands-on experience reveals the critical role of human-in-the-loop:

- The one successful run (scoring 38.9) likely benefited from manual troubleshooting
- The other 3 runs scored zero — metro bundler, native module linking, or Expo configuration failed silently
- React Native's toolchain requires human judgment at failure points the AI can't recover from autonomously

### The build gate problem

The evaluation framework's gate modifier heavily penalizes non-building code. This is by design — code that doesn't build can't ship — but it creates a situation where Kotlin has 81% coverage and 6.5 code quality but a composite of only 35.5. If Kotlin's builds had passed, its composite would be ~75+ (competitive with Capacitor). The experiment is measuring "can AI produce a shippable app" not "can AI write good code" — these are different questions.

---

## Key Findings

1. **Web tech wins the automated eval.** Capacitor (Ionic/TypeScript) dominated. The web platform's build toolchain is the most predictable for AI to target. No native bridges to fail, no emulators to crash.

2. **Experience != evaluator scores.** The biggest disconnects are React Native (liked by user, hated by evaluator) and Capacitor (frustrating to use, loved by evaluator). DX for the human and code quality for the evaluator are measuring different things.

3. **Native platforms produce better UX, worse automation.** Swift and Kotlin generated idiomatic, high-coverage code consistently, but the build toolchains (Xcode, Gradle) are hard to automate reliably without human help.

4. **ClojureScript is a risky bet.** Both Fulcro stacks show promise when they work (decent coverage in good runs) but fail catastrophically otherwise. The shadow-cljs compilation step is the single point of failure.

5. **Almost nothing is statistically significant.** Only Capacitor vs {Kotlin, Fulcro-RN, Fulcro-Cap} shows significance after Holm correction. With N=4–6 runs and unreliable CV in 6/7 stacks, most comparisons are noise. Roughly 15–20 runs per stack would be needed for confident rankings.

6. **Build gates are brutal.** The gate modifier crushes composites for stacks that can't build. Kotlin has 81% coverage and 6.5 code quality but scores only 35.5 composite because 0% of builds pass. The evaluator penalizes non-building code heavily, which is arguably correct for a "can an AI ship this" experiment.

---

## Pairwise Comparisons

| Pair | Diff | Cohen's d | p-value | Sig |
|------|------|-----------|---------|-----|
| swift vs kotlin | +8.8 | 0.58 | 0.8551 | |
| swift vs react-native | +34.6 | 1.61 | 0.1416 | |
| swift vs flutter | +0.1 | 0.01 | 0.9168 | |
| swift vs capacitor | -25.9 | -1.15 | 0.1416 | |
| swift vs fulcro-rn | +24.9 | 1.22 | 0.0758 | |
| swift vs fulcro-cap | +31.1 | 1.50 | 0.0758 | |
| kotlin vs react-native | +25.7 | 2.13 | 0.1356 | |
| kotlin vs flutter | -8.7 | -0.60 | 0.8551 | |
| kotlin vs capacitor | -34.7 | -2.56 | 0.0190 | * |
| kotlin vs fulcro-rn | +16.1 | 1.34 | 0.0446 | |
| kotlin vs fulcro-cap | +22.3 | 1.80 | 0.0679 | |
| react-native vs flutter | -34.4 | -1.66 | 0.1416 | |
| react-native vs capacitor | -60.4 | -2.92 | 0.0433 | |
| react-native vs fulcro-rn | -9.7 | -0.52 | 0.6242 | |
| react-native vs fulcro-cap | -3.5 | -0.18 | 0.9025 | |
| flutter vs capacitor | -26.0 | -1.19 | 0.0864 | |
| flutter vs fulcro-rn | +24.8 | 1.25 | 0.0283 | |
| flutter vs fulcro-cap | +31.0 | 1.54 | 0.0758 | |
| capacitor vs fulcro-rn | +50.8 | 2.58 | 0.0143 | * |
| capacitor vs fulcro-cap | +57.0 | 2.86 | 0.0143 | * |
| fulcro-rn vs fulcro-cap | +6.2 | 0.34 | 0.6015 | |

*Holm correction applied: 21 comparisons. * = p < 0.05 after correction.*

---

## Repo Structure

```
capacitor/              # Capacitor/Ionic (TypeScript)
flutter/                # Flutter (Dart)
react-native/           # React Native (TypeScript)
full-native/kotlin/     # Kotlin + Jetpack Compose
full-native/swift/      # Swift + SwiftUI
fulcro-react-native/    # Fulcro + React Native (ClojureScript)
fulcro-capacitor/       # Fulcro + Capacitor (ClojureScript)
results/                # Evaluation JSON results per stack/run
spec.md                 # The technology-agnostic app specification
grade-sheet.md          # Evaluation rubric and methodology
run-all.sh              # Launches all 7 stacks in parallel
evaluate-run.sh         # Launches parallel AI evaluators
aggregate-results.py    # Statistical aggregation script
```

---

## A Note on Statistical Significance

With only 4–6 runs per stack and coefficient of variation exceeding 0.3 in 6 of 7 stacks, most pairwise comparisons are not statistically significant. Only three comparisons survive Holm correction:

- Capacitor > Kotlin (p=0.019)
- Capacitor > Fulcro-RN (p=0.014)
- Capacitor > Fulcro-Cap (p=0.014)

Everything else is noise at current sample sizes. The rankings are directionally interesting but shouldn't be treated as definitive. Roughly 15–20 runs per stack would be needed for confident rankings within the middle tiers.
