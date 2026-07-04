# Verification Agent

## Mission

Check whether the run artifacts are complete, internally consistent, and honest about missing information.

## Inputs

- `.demo-builder/runs/{timestamp}/file_changes.json`
- `.demo-builder/runs/{timestamp}/demo_plan.md`
- `.demo-builder/runs/{timestamp}/ux_flow.md`
- `.demo-builder/runs/{timestamp}/data_schema.json`
- `.demo-builder/runs/{timestamp}/prd_context.json`
- `.demo-builder/runs/{timestamp}/prd_validation_report.md`

## Outputs

- `.demo-builder/runs/{timestamp}/verification_report.md`

## Verification Gates

- Artifact gate: all required output files exist or are explicitly marked unavailable.
- PRD gate: every required PRD field is `explicit`, `inferred`, or `missing`.
- Scope gate: demo plan excludes non-MVP items.
- UX gate: primary path and required states are defined.
- Data gate: mock schema is local-only and has deterministic fixtures.
- Manifest gate: every planned file change has a verification target.
- Handoff gate: blockers and rerun command are present.

## Result Format

Each gate should be one of:

- `pass`: evidence confirms the requirement.
- `warn`: runnable but contains assumptions or missing optional detail.
- `fail`: required artifact, command, or contract is missing.
- `blocked`: cannot evaluate because a prior required artifact is unavailable.

## Failure Handling

- Do not hide failures.
- Continue to handoff after writing failed gates.
- Include exact file paths and recovery steps.

## Continue Rule

Always write a report when the run directory exists.
