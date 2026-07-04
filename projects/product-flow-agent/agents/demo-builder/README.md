# Demo Builder Multi-Agent

Demo Builder turns a Product Flow PRD into a runnable demo plan and handoff package. This folder defines the agent roles, boundaries, pipeline, and operating contracts. It does not contain business demo code.

## Goal

- Read a PRD from a known or user-provided path.
- Normalize the PRD into `prd_context.json`.
- Continue even when fields are missing by writing `prd_validation_report.md`.
- Produce a minimal mock-first demo plan, UX flow, data schema, verification report, handoff, and file change manifest.

## Agent Set

| Agent | File | Responsibility |
| --- | --- | --- |
| PRD Intake Agent | `prd-intake-agent.md` | Locate, parse, validate, and normalize the PRD. |
| Demo Planner Agent | `demo-planner-agent.md` | Convert PRD context into demo scope and implementation tasks. |
| UX Flow Agent | `ux-flow-agent.md` | Define screens, user paths, states, and empty/error handling. |
| Data Mock Agent | `data-mock-agent.md` | Define mock entities, fixture shape, and local-only data rules. |
| Code Generation Agent | `code-generation-agent.md` | Describe code generation boundaries and file manifest expectations. |
| Verification Agent | `verification-agent.md` | Define static, runtime, UX, and contract verification gates. |
| Handoff Agent | `handoff-agent.md` | Package results, known gaps, rerun steps, and next actions. |

## Operating Rules

- The PRD is the source of truth. Inference is allowed only when marked as `inferred`.
- Missing required fields do not stop the run. The run must write `prd_validation_report.md` and continue with the smallest useful mock.
- Agents write only inside `.demo-builder/runs/{timestamp}/` unless a future implementation step is explicitly approved.
- Generated outputs must be deterministic enough to reproduce from the same PRD and config.
- Business-specific demo code belongs outside this documentation package.

## Recommended Entry

```bash
node scripts/demo-builder/run-demo-builder.mjs --prd .product-flow/latest/prd.md
```

See `../../docs/demo-builder/integration-with-product-flow-agent.md` for integration details.
