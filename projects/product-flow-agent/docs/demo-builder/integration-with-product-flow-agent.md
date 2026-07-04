# Integration With Product Flow Agent

## Recommended Command

```bash
node scripts/demo-builder/run-demo-builder.mjs --prd .product-flow/latest/prd.md
```

## Integration Point

Product Flow Agent should export or copy its latest PRD to:

```text
.product-flow/latest/prd.md
```

Demo Builder then reads that PRD, creates a timestamped run directory, and writes planning artifacts under:

```text
.demo-builder/runs/{timestamp}/
```

## Expected Flow

1. Product Flow Agent produces or updates a PRD.
2. Demo Builder intake reads the PRD.
3. Intake writes `prd_context.json` and `prd_validation_report.md`.
4. Planner, UX, data, verification, and handoff agents write their artifacts.
5. A future implementation pass can read `demo_plan.md`, `ux_flow.md`, and `data_schema.json`.

## Path Handling

- Use `--prd` for an explicit PRD file.
- If `--prd` is omitted, Demo Builder searches the default paths from `docs/demo-builder/input-contract.md`.
- The selected PRD path must be recorded in every run handoff.

## Non-Blocking PRD Validation

Demo Builder must continue when PRD fields are missing. It should:

- Mark fields as `explicit`, `inferred`, or `missing`.
- Write `prd_validation_report.md`.
- Generate a minimum mock plan.
- Carry all assumptions into `demo_plan.md`, `verification_report.md`, and `handoff.md`.

## Implementation Boundary

This documentation package defines the framework and contracts. It does not implement `scripts/demo-builder/run-demo-builder.mjs` and does not create business demo code.

## Suggested Future Script Behavior

```bash
node scripts/demo-builder/run-demo-builder.mjs --prd .product-flow/latest/prd.md
```

Expected script responsibilities:

- Resolve PRD path.
- Create `.demo-builder/runs/{timestamp}/`.
- Run the agent stages in `agents/demo-builder/pipeline.md`.
- Apply templates from `.demo-builder/templates/`.
- Write all files defined in `docs/demo-builder/output-contract.md`.
- Exit non-zero only for hard failures such as missing PRD file or run directory creation failure.
