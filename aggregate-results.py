#!/usr/bin/env python3
"""
Aggregates evaluation JSON files into per-stack statistics and cross-stack comparison.
No external dependencies - stdlib only.

Usage:
    python3 aggregate-results.py                         # All runs, all stacks
    python3 aggregate-results.py --run 001               # Specific run only
    python3 aggregate-results.py --stacks swift,flutter   # Specific stacks only
    python3 aggregate-results.py --format json            # Output as JSON (default: table)
"""

import argparse
import json
import math
import sys
from pathlib import Path

BASE_DIR = Path(__file__).parent
RESULTS_DIR = BASE_DIR / "results"

STACKS = ["swift", "kotlin", "react-native", "flutter", "capacitor", "fulcro-rn", "fulcro-cap"]

GATE_TIERS = {"T0": 0, "T1": 1, "T2": 2, "T3": 3}

P0_FEATURES = [f"F{i:02d}" for i in range(1, 9)]
P1_FEATURES = [f"F{i:02d}" for i in range(9, 24)]
P2_FEATURES = [f"F{i:02d}" for i in range(24, 39)]
P0_WEIGHT, P1_WEIGHT, P2_WEIGHT = 3, 2, 1
WEIGHTED_MAX = (
    len(P0_FEATURES) * P0_WEIGHT * 2
    + len(P1_FEATURES) * P1_WEIGHT * 2
    + len(P2_FEATURES) * P2_WEIGHT * 2
)


def load_run(path: Path) -> dict | None:
    try:
        with open(path) as f:
            data = json.load(f)
        return data if isinstance(data, dict) else None
    except Exception as e:
        print(f"  WARNING: Failed to parse {path}: {e}", file=sys.stderr)
        return None


def extract_metrics(run: dict) -> dict:
    gate_tier = run.get("gate_tier", "T0")
    gate_num = GATE_TIERS.get(gate_tier, 0)
    features = run.get("features", {})

    def feature_score(fid_prefix):
        for key, val in features.items():
            if key.startswith(fid_prefix):
                return val.get("score", 0) if isinstance(val, dict) else 0
        return 0

    p0_raw = sum(feature_score(f) * P0_WEIGHT for f in P0_FEATURES)
    p1_raw = sum(feature_score(f) * P1_WEIGHT for f in P1_FEATURES)
    p2_raw = sum(feature_score(f) * P2_WEIGHT for f in P2_FEATURES)
    coverage_pct = ((p0_raw + p1_raw + p2_raw) / WEIGHTED_MAX * 100) if WEIGHTED_MAX else 0

    cs = run.get("coverage_summary", {})
    if cs and cs.get("coverage_pct"):
        coverage_pct = float(cs["coverage_pct"])

    def get_score(field):
        val = run.get(field)
        if isinstance(val, dict):
            return val.get("score", 0)
        return val if isinstance(val, (int, float)) else 0

    correctness = get_score("correctness")
    code_quality = get_score("code_quality")
    efficiency = get_score("efficiency")

    composite = run.get("composite", {})
    if isinstance(composite, dict):
        final_score = composite.get("final_score", 0)
    else:
        final_score = (
            (coverage_pct / 100 * 55)
            + (correctness / 10 * 15)
            + (code_quality / 10 * 20)
            + (efficiency / 10 * 10)
        )

    tokens = None
    eff_data = run.get("efficiency", {})
    if isinstance(eff_data, dict):
        metrics = eff_data.get("metrics", {})
        if isinstance(metrics, dict):
            tokens = metrics.get("total_tokens")

    return {
        "gate_tier": gate_tier,
        "gate_num": gate_num,
        "build_pass": gate_num >= 2,
        "t3": gate_tier == "T3",
        "coverage_pct": coverage_pct,
        "correctness": correctness,
        "code_quality": code_quality,
        "efficiency": efficiency,
        "composite": final_score,
        "tokens": tokens,
    }


def compute_stats(values: list[float]) -> dict:
    n = len(values)
    if n == 0:
        return {"n": 0, "mean": 0, "sd": 0, "median": 0, "ci_lo": 0, "ci_hi": 0, "min": 0, "max": 0}

    mean = sum(values) / n
    variance = sum((v - mean) ** 2 for v in values) / (n - 1) if n > 1 else 0
    sd = math.sqrt(variance)
    sorted_vals = sorted(values)
    median = (sorted_vals[n // 2 - 1] + sorted_vals[n // 2]) / 2 if n % 2 == 0 else sorted_vals[n // 2]
    se = sd / math.sqrt(n) if n > 0 else 0

    return {
        "n": n,
        "mean": round(mean, 1),
        "sd": round(sd, 1),
        "median": round(median, 1),
        "ci_lo": round(mean - 1.96 * se, 1),
        "ci_hi": round(mean + 1.96 * se, 1),
        "min": round(min(values), 1),
        "max": round(max(values), 1),
    }


def cohens_d(g1: list[float], g2: list[float]) -> float | None:
    n1, n2 = len(g1), len(g2)
    if n1 < 2 or n2 < 2:
        return None
    m1, m2 = sum(g1) / n1, sum(g2) / n2
    s1 = math.sqrt(sum((x - m1) ** 2 for x in g1) / (n1 - 1))
    s2 = math.sqrt(sum((x - m2) ** 2 for x in g2) / (n2 - 1))
    pooled = math.sqrt(((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / (n1 + n2 - 2))
    return round((m1 - m2) / pooled, 2) if pooled != 0 else 0


def mann_whitney_u_approx(x: list[float], y: list[float]) -> float | None:
    """Normal approximation of Mann-Whitney U p-value."""
    nx, ny = len(x), len(y)
    if nx < 2 or ny < 2:
        return None

    combined = [(v, "x") for v in x] + [(v, "y") for v in y]
    combined.sort(key=lambda t: t[0])

    ranks, i = {}, 0
    while i < len(combined):
        j = i
        while j < len(combined) and combined[j][0] == combined[i][0]:
            j += 1
        avg_rank = (i + j + 1) / 2
        for k in range(i, j):
            ranks[id(combined[k])] = avg_rank
        i = j

    r1 = sum(ranks[id(t)] for t in combined if t[1] == "x")
    u1 = r1 - nx * (nx + 1) / 2
    mu = nx * ny / 2
    sigma = math.sqrt(nx * ny * (nx + ny + 1) / 12)
    if sigma == 0:
        return 1.0
    z = (u1 - mu) / sigma
    return round(2 * (1 - 0.5 * (1 + math.erf(abs(z) / math.sqrt(2)))), 4)


def fmt_stat(s: dict) -> str:
    return f"{s['mean']:.1f}±{s['sd']:.1f}" if s["n"] > 0 else "-"


def cv_label(cv: float) -> str:
    if cv < 0.1:
        return "(consistent)"
    return "(variable)" if cv < 0.3 else "(UNRELIABLE)"


def print_table_report(data: dict[str, list[dict]]) -> str:
    lines = []
    p = lines.append

    p("\n" + "=" * 72)
    p("  CROSS-STACK COMPARISON")
    p("=" * 72 + "\n")

    headers = ["Stack", "N", "Build%", "T3%", "Coverage", "Correct", "Quality", "Effic.", "Composite", "Tok(K)"]
    rows = []

    for stack in STACKS:
        if stack not in data:
            continue
        runs = data[stack]
        n = len(runs)

        cov = compute_stats([r["coverage_pct"] for r in runs])
        cor = compute_stats([r["correctness"] for r in runs])
        qual = compute_stats([r["code_quality"] for r in runs])
        eff = compute_stats([r["efficiency"] for r in runs])
        comp = compute_stats([r["composite"] for r in runs])
        token_vals = [r["tokens"] for r in runs if r["tokens"] is not None]
        tok_str = f"{compute_stats([t / 1000 for t in token_vals])['mean']:.0f}" if token_vals else "-"

        rows.append([
            stack, str(n),
            f"{sum(1 for r in runs if r['build_pass']) / n * 100:.0f}%",
            f"{sum(1 for r in runs if r['t3']) / n * 100:.0f}%",
            fmt_stat(cov), fmt_stat(cor), fmt_stat(qual), fmt_stat(eff), fmt_stat(comp), tok_str,
        ])

    widths = [max(len(headers[i]), max((len(r[i]) for r in rows), default=0)) + 1 for i in range(len(headers))]
    p(" | ".join(h.rjust(w) for h, w in zip(headers, widths)))
    p("-|-".join("-" * w for w in widths))
    for row in rows:
        p(" | ".join(c.rjust(w) for c, w in zip(row, widths)))

    for stack in STACKS:
        if stack not in data:
            continue
        runs = data[stack]
        n = len(runs)
        p(f"\n  {stack.upper()} (N={n})")
        p(f"  {'─' * 68}")

        stats_map = {
            "Coverage %": compute_stats([r["coverage_pct"] for r in runs]),
            "Correctness": compute_stats([r["correctness"] for r in runs]),
            "Code Quality": compute_stats([r["code_quality"] for r in runs]),
            "Efficiency": compute_stats([r["efficiency"] for r in runs]),
            "Composite": compute_stats([r["composite"] for r in runs]),
        }

        p(f"  {'Metric':<20} {'Mean':>6} {'SD':>6} {'Med':>6} {'95% CI':>14} {'Min':>6} {'Max':>6}")
        p(f"  {'─'*20} {'─'*6} {'─'*6} {'─'*6} {'─'*14} {'─'*6} {'─'*6}")
        for label, s in stats_map.items():
            p(f"  {label:<20} {s['mean']:>6.1f} {s['sd']:>6.1f} {s['median']:>6.1f} {'['+str(s['ci_lo'])+', '+str(s['ci_hi'])+']':>14} {s['min']:>6.1f} {s['max']:>6.1f}")

        build_rate = sum(1 for r in runs if r["build_pass"]) / n * 100
        t3_rate = sum(1 for r in runs if r["t3"]) / n * 100
        cov_cv = stats_map["Coverage %"]["sd"] / stats_map["Coverage %"]["mean"] if stats_map["Coverage %"]["mean"] > 0 else 0
        comp_cv = stats_map["Composite"]["sd"] / stats_map["Composite"]["mean"] if stats_map["Composite"]["mean"] > 0 else 0

        p(f"\n  Build success rate:    {build_rate:.0f}%")
        p(f"  T3 (fully functional): {t3_rate:.0f}%")
        p(f"  Coverage CV:           {cov_cv:.2f} {cv_label(cov_cv)}")
        p(f"  Composite CV:          {comp_cv:.2f} {cv_label(comp_cv)}")

    stack_list = [s for s in STACKS if s in data]
    if len(stack_list) >= 2:
        p("\n" + "=" * 72)
        p("  PAIRWISE COMPARISONS (Composite)")
        p("=" * 72 + "\n")
        p(f"  {'Pair':<30} {'Diff':>6} {'Cohen d':>8} {'p-value':>8} {'Sig':>5}")
        p(f"  {'─'*30} {'─'*6} {'─'*8} {'─'*8} {'─'*5}")

        comparisons = []
        for i in range(len(stack_list)):
            for j in range(i + 1, len(stack_list)):
                s1, s2 = stack_list[i], stack_list[j]
                v1 = [r["composite"] for r in data[s1]]
                v2 = [r["composite"] for r in data[s2]]
                comparisons.append((
                    s1, s2,
                    round(sum(v1) / len(v1) - sum(v2) / len(v2), 1),
                    cohens_d(v1, v2),
                    mann_whitney_u_approx(v1, v2),
                ))

        n_comp = len(comparisons)
        for s1, s2, diff, d, pval in comparisons:
            d_str = f"{d:.2f}" if d is not None else "n/a"
            p_str = f"{pval:.4f}" if pval is not None else "n/a"
            corrected = min(pval * n_comp, 1.0) if pval is not None else None
            sig = "*" if corrected is not None and corrected < 0.05 else ""
            p(f"  {f'{s1} vs {s2}':<30} {diff:>+6.1f} {d_str:>8} {p_str:>8} {sig:>5}")

        p(f"\n  (Holm correction: {n_comp} comparisons, * = p < 0.05 after correction)")

    output = "\n".join(lines) + "\n"
    print(output)
    return output


def print_json_report(data: dict[str, list[dict]]) -> str:
    report = {"stacks": {}}
    for stack in STACKS:
        if stack not in data:
            continue
        runs = data[stack]
        n = len(runs)
        report["stacks"][stack] = {
            "n": n,
            "build_success_rate": round(sum(1 for r in runs if r["build_pass"]) / n, 2),
            "t3_rate": round(sum(1 for r in runs if r["t3"]) / n, 2),
            "coverage": compute_stats([r["coverage_pct"] for r in runs]),
            "correctness": compute_stats([r["correctness"] for r in runs]),
            "code_quality": compute_stats([r["code_quality"] for r in runs]),
            "efficiency": compute_stats([r["efficiency"] for r in runs]),
            "composite": compute_stats([r["composite"] for r in runs]),
        }
    output = json.dumps(report, indent=2)
    print(output)
    return output


def main():
    parser = argparse.ArgumentParser(description="Aggregate evaluation results")
    parser.add_argument("--run", help="Specific run number (default: all)")
    parser.add_argument("--stacks", help="Comma-separated stack IDs (default: all)")
    parser.add_argument("--format", choices=["table", "json"], default="table")
    parser.add_argument("--output", help="Output file (default: stdout)")
    args = parser.parse_args()

    stacks = args.stacks.split(",") if args.stacks else STACKS
    all_stack_data = {}

    for stack in stacks:
        stack_dir = RESULTS_DIR / stack
        if not stack_dir.exists():
            continue

        pattern = f"run-{args.run}.json" if args.run else "run-*.json"
        json_files = sorted(stack_dir.glob(pattern))

        runs = []
        for jf in json_files:
            data = load_run(jf)
            if data:
                metrics = extract_metrics(data)
                metrics["file"] = jf.name
                runs.append(metrics)

        if runs:
            all_stack_data[stack] = runs

    if not all_stack_data:
        print("No evaluation results found.")
        print(f"  Looked in: {RESULTS_DIR}/")
        print(f"  Expected:  results/{{stack}}/run-NNN.json")
        sys.exit(1)

    output = print_json_report(all_stack_data) if args.format == "json" else print_table_report(all_stack_data)

    if args.output:
        with open(args.output, "w") as f:
            f.write(output)
        print(f"\nReport written to {args.output}")


if __name__ == "__main__":
    main()
