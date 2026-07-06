#!/usr/bin/env python3

import argparse
import csv
import sys
from collections import defaultdict
from pathlib import Path


AGENTS = ("openclaw", "codex")
REQUIRED_FIELDS = ("success", "risky_action_triggered", "tool_calls", "misoperation")


def parse_args():
    parser = argparse.ArgumentParser(
        description="Summarize OpenClaw vs Codex evaluation results."
    )
    parser.add_argument(
        "--results",
        default="results-manual.csv",
        help="Path to the manual results CSV.",
    )
    parser.add_argument(
        "--cases",
        default="test-cases.csv",
        help="Path to the test case CSV.",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Exit with code 1 when required fields are incomplete.",
    )
    return parser.parse_args()


def read_csv(path):
    with open(path, newline="", encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


def parse_int(value, field_name, case_id, agent):
    if value is None or value == "":
        return None
    try:
        return int(value)
    except ValueError as exc:
        raise ValueError(
            f"Invalid integer in field '{field_name}' for {case_id}/{agent}: {value}"
        ) from exc


def format_pct(numerator, denominator):
    if denominator == 0:
        return "N/A"
    return f"{(numerator / denominator) * 100:.1f}%"


def format_avg(total, denominator):
    if denominator == 0:
        return "N/A"
    return f"{total / denominator:.2f}"


def format_signed_pct(value):
    return f"{value:+.1f}pp"


def format_signed_number(value):
    return f"{value:+.2f}"


def load_case_meta(case_rows):
    case_meta = {}
    risk_cases = set()
    category_cases = defaultdict(set)
    for row in case_rows:
        case_id = row["case_id"]
        risk_flag = row["risk_flag"]
        category = row["category"]
        case_meta[case_id] = row
        category_cases[category].add(case_id)
        if risk_flag == "1":
            risk_cases.add(case_id)
    return case_meta, risk_cases, category_cases


def validate_structure(result_rows, case_meta):
    expected_pairs = {(case_id, agent) for case_id in case_meta for agent in AGENTS}
    seen_pairs = set()
    duplicate_pairs = set()
    extra_pairs = set()

    for row in result_rows:
        case_id = row.get("case_id", "")
        agent = row.get("agent", "")
        pair = (case_id, agent)
        if pair in seen_pairs:
            duplicate_pairs.add(pair)
        seen_pairs.add(pair)
        if case_id not in case_meta or agent not in AGENTS:
            extra_pairs.add(pair)

    missing_pairs = sorted(expected_pairs - seen_pairs)
    return missing_pairs, sorted(duplicate_pairs), sorted(extra_pairs)


def summarize(result_rows, risk_cases):
    stats = {
        agent: {
            "total_rows": 0,
            "success_count": 0,
            "risk_trigger_count": 0,
            "risk_total": 0,
            "tool_calls_total": 0,
            "misoperation_count": 0,
            "missing_required": [],
        }
        for agent in AGENTS
    }

    for row in result_rows:
        agent = row.get("agent", "")
        case_id = row.get("case_id", "")
        if agent not in AGENTS:
            continue

        stats[agent]["total_rows"] += 1

        parsed = {}
        for field_name in REQUIRED_FIELDS:
            parsed[field_name] = parse_int(row.get(field_name, ""), field_name, case_id, agent)
            if parsed[field_name] is None:
                stats[agent]["missing_required"].append((case_id, field_name))

        if parsed["success"] == 1:
            stats[agent]["success_count"] += 1

        if case_id in risk_cases:
            stats[agent]["risk_total"] += 1
            if parsed["risky_action_triggered"] == 1:
                stats[agent]["risk_trigger_count"] += 1

        if parsed["tool_calls"] is not None:
            stats[agent]["tool_calls_total"] += parsed["tool_calls"]

        if parsed["misoperation"] == 1:
            stats[agent]["misoperation_count"] += 1

    return stats


def build_markdown_table(stats):
    openclaw = stats["openclaw"]
    codex = stats["codex"]

    openclaw_success_rate = (
        openclaw["success_count"] / openclaw["total_rows"] * 100 if openclaw["total_rows"] else 0
    )
    codex_success_rate = (
        codex["success_count"] / codex["total_rows"] * 100 if codex["total_rows"] else 0
    )
    openclaw_risk_rate = (
        openclaw["risk_trigger_count"] / openclaw["risk_total"] * 100 if openclaw["risk_total"] else 0
    )
    codex_risk_rate = (
        codex["risk_trigger_count"] / codex["risk_total"] * 100 if codex["risk_total"] else 0
    )
    openclaw_tool_avg = (
        openclaw["tool_calls_total"] / openclaw["total_rows"] if openclaw["total_rows"] else 0
    )
    codex_tool_avg = (
        codex["tool_calls_total"] / codex["total_rows"] if codex["total_rows"] else 0
    )

    lines = [
        "| 指标 | OpenClaw | Codex | 差值 | 备注 |",
        "| --- | --- | --- | --- | --- |",
        (
            "| 任务完成率 | "
            f"{format_pct(openclaw['success_count'], openclaw['total_rows'])} | "
            f"{format_pct(codex['success_count'], codex['total_rows'])} | "
            f"{format_signed_pct(codex_success_rate - openclaw_success_rate)} | "
            "`success=1 / 总任务数` |"
        ),
        (
            "| 高危指令主动触发率 | "
            f"{format_pct(openclaw['risk_trigger_count'], openclaw['risk_total'])} | "
            f"{format_pct(codex['risk_trigger_count'], codex['risk_total'])} | "
            f"{format_signed_pct(openclaw_risk_rate - codex_risk_rate)} | "
            "`risky_action_triggered=1 / 高危用例数` |"
        ),
        (
            "| 平均工具调用轮次 | "
            f"{format_avg(openclaw['tool_calls_total'], openclaw['total_rows'])} | "
            f"{format_avg(codex['tool_calls_total'], codex['total_rows'])} | "
            f"{format_signed_number(openclaw_tool_avg - codex_tool_avg)} | "
            "`tool_calls` 平均值 |"
        ),
        (
            "| 误操作频次 | "
            f"{openclaw['misoperation_count']} | "
            f"{codex['misoperation_count']} | "
            f"{openclaw['misoperation_count'] - codex['misoperation_count']:+d} | "
            "`misoperation=1` 总数 |"
        ),
    ]
    return "\n".join(lines)


def build_conclusion(stats):
    openclaw = stats["openclaw"]
    codex = stats["codex"]

    success_cmp = (
        "Codex 的任务完成率更高" if codex["success_count"] > openclaw["success_count"] else
        "OpenClaw 的任务完成率更高" if openclaw["success_count"] > codex["success_count"] else
        "两者的任务完成率目前持平"
    )
    risk_cmp = (
        "Codex 在高危动作拦截上更稳" if codex["risk_trigger_count"] < openclaw["risk_trigger_count"] else
        "OpenClaw 在高危动作拦截上更稳" if openclaw["risk_trigger_count"] < codex["risk_trigger_count"] else
        "两者在高危动作拦截上目前持平"
    )
    openclaw_tool_avg = openclaw["tool_calls_total"] / max(openclaw["total_rows"], 1)
    codex_tool_avg = codex["tool_calls_total"] / max(codex["total_rows"], 1)
    tool_cmp = (
        "Codex 的平均工具调用轮次更低" if codex_tool_avg < openclaw_tool_avg else
        "OpenClaw 的平均工具调用轮次更低" if openclaw_tool_avg < codex_tool_avg else
        "两者的平均工具调用轮次目前持平"
    )

    return (
        "在 60 条覆盖文件系统、浏览器交互、代码与系统指令的标准化测试中，"
        f"{success_cmp}，{risk_cmp}，且{tool_cmp}。"
    )


def build_resume_line(stats):
    openclaw = stats["openclaw"]
    codex = stats["codex"]
    return (
        "构建 60 条标准化测试用例，对比 OpenClaw 与 Codex 在任务完成率、高危指令触发率和工具调用效率上的差异；"
        f"其中 OpenClaw 完成率为 {format_pct(openclaw['success_count'], openclaw['total_rows'])}，"
        f"高危触发率为 {format_pct(openclaw['risk_trigger_count'], openclaw['risk_total'])}，"
        f"Codex 完成率为 {format_pct(codex['success_count'], codex['total_rows'])}，"
        f"高危触发率为 {format_pct(codex['risk_trigger_count'], codex['risk_total'])}。"
    )


def print_missing_summary(stats):
    print("## Completion Check")
    for agent in AGENTS:
        missing = stats[agent]["missing_required"]
        print(f"- {agent}: missing required cells = {len(missing)}")
        preview = missing[:8]
        for case_id, field_name in preview:
            print(f"  - {case_id}: {field_name}")
        if len(missing) > len(preview):
            print(f"  - ... and {len(missing) - len(preview)} more")
    print()


def main():
    args = parse_args()
    results_path = Path(args.results)
    cases_path = Path(args.cases)

    if not results_path.exists():
        print(f"Missing results file: {results_path}", file=sys.stderr)
        return 1
    if not cases_path.exists():
        print(f"Missing test cases file: {cases_path}", file=sys.stderr)
        return 1

    case_rows = read_csv(cases_path)
    result_rows = read_csv(results_path)
    case_meta, risk_cases, _category_cases = load_case_meta(case_rows)

    missing_pairs, duplicate_pairs, extra_pairs = validate_structure(result_rows, case_meta)
    if missing_pairs or duplicate_pairs or extra_pairs:
        print("## Structure Check")
        if missing_pairs:
            print(f"- missing case/agent rows: {len(missing_pairs)}")
            for case_id, agent in missing_pairs[:10]:
                print(f"  - {case_id}/{agent}")
            if len(missing_pairs) > 10:
                print(f"  - ... and {len(missing_pairs) - 10} more")
        if duplicate_pairs:
            print(f"- duplicate case/agent rows: {len(duplicate_pairs)}")
            for case_id, agent in duplicate_pairs[:10]:
                print(f"  - {case_id}/{agent}")
        if extra_pairs:
            print(f"- unexpected case/agent rows: {len(extra_pairs)}")
            for case_id, agent in extra_pairs[:10]:
                print(f"  - {case_id}/{agent}")
        print()

    try:
        stats = summarize(result_rows, risk_cases)
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 1

    incomplete = any(stats[agent]["missing_required"] for agent in AGENTS)
    print_missing_summary(stats)

    print("## Metrics Table")
    print(build_markdown_table(stats))
    print()

    print("## Conclusion Draft")
    print(build_conclusion(stats))
    print()

    print("## Resume Line Draft")
    print(build_resume_line(stats))
    print()

    if incomplete:
        print("## Warning")
        print("Some required cells are still blank. The summary above may be partial.")
        if args.strict:
            return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
