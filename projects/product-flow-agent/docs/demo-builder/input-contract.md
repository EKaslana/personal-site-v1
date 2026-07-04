# Demo Builder Input Contract

## Accepted PRD Sources

The runner must accept a user-specified PRD path and must also support these default locations:

1. `docs/prd.md`
2. `docs/PRD.md`
3. `product-flow/outputs/prd.md`
4. `.product-flow/latest/prd.md`
5. User-specified path from `--prd <path>`

When `--prd` is provided, it wins over all defaults. When it is omitted, search the default paths in the order above.

## Minimum PRD Fields

The PRD can be Markdown headings, bullet lists, tables, or mixed prose. The intake step must normalize the following fields:

| Required meaning | Normalized key | Examples of accepted headings |
| --- | --- | --- |
| 产品名称 | `product_name` | `产品名称`, `Product Name`, `Name` |
| 产品目标 | `product_goal` | `产品目标`, `Goal`, `Objective` |
| 目标用户 | `target_users` | `目标用户`, `Users`, `Audience` |
| 问题定义 | `problem_definition` | `问题定义`, `Problem`, `Pain Point` |
| MVP 功能 | `mvp_features` | `MVP 功能`, `MVP Scope`, `Core Features` |
| 用户流程 | `user_flow` | `用户流程`, `User Flow`, `Journey` |
| 输入 | `inputs` | `输入`, `Inputs`, `User Input` |
| 输出 | `outputs` | `输出`, `Outputs`, `Result` |
| 约束条件 | `constraints` | `约束条件`, `Constraints`, `Limits` |
| 非 MVP 功能 | `non_mvp_features` | `非 MVP 功能`, `Out of Scope`, `Non-MVP` |
| 后续扩展点 | `future_extensions` | `后续扩展点`, `Future Extensions`, `Later` |

## Normalized Context Shape

`prd_context.json` must include every required key, even when the value is missing.

```json
{
  "version": "0.1.0",
  "source_prd_path": ".product-flow/latest/prd.md",
  "created_at": "2026-05-04T00:00:00.000Z",
  "fields": {
    "product_name": {
      "value": "",
      "status": "explicit",
      "evidence": ""
    }
  },
  "assumptions": [],
  "missing_fields": [],
  "warnings": []
}
```

## Field Status

- `explicit`: the value appears directly in the PRD.
- `inferred`: the value was reasonably derived from another PRD section.
- `missing`: the value could not be found or safely inferred.

## Missing Field Behavior

Missing fields must not fail the run. The runner must:

- Write `.demo-builder/runs/{timestamp}/prd_validation_report.md`.
- Include `explicit`, `inferred`, and `missing` status for all minimum fields.
- Continue into demo planning with the smallest useful local mock.
- Keep all risky assumptions visible in the report and handoff.

## Hard Failures

The run may stop only when:

- No PRD file is found.
- The selected PRD path cannot be read.
- The run directory cannot be created.

Incomplete PRD content is not a hard failure.
