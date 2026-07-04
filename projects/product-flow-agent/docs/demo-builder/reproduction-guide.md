# Demo Builder Reproduction Guide

## Environment Requirements

- macOS, Linux, or another shell environment with Node.js available.
- Node.js 18 or newer.
- Repository root: `product-flow-agent`.
- A PRD Markdown file in one supported location.

Check Node:

```bash
node --version
```

## Install Dependencies

From the repository root:

```bash
npm install --cache .npm-cache
```

## Put In A PRD

Recommended Product Flow output path:

```text
.product-flow/latest/prd.md
```

Supported alternatives:

```text
docs/prd.md
docs/PRD.md
product-flow/outputs/prd.md
```

You can also pass a custom path:

```bash
node scripts/demo-builder/run-demo-builder.mjs --prd path/to/prd.md
```

## Run Demo Builder

Recommended command:

```bash
node scripts/demo-builder/run-demo-builder.mjs --prd .product-flow/latest/prd.md
```

Expected output directory:

```text
.demo-builder/runs/{timestamp}/
```

## View Results

Open these files in the latest run directory:

```text
prd_validation_report.md
demo_plan.md
ux_flow.md
data_schema.json
verification_report.md
handoff.md
file_changes.json
```

Start with `handoff.md` when you only need the result summary.

## Start Demo

This framework package does not create business demo code. When a future implementation run creates app files, use the project dev command:

```bash
npm run dev
```

Then open the local URL printed by the dev server.

## Regenerate

Run Demo Builder again with the same or updated PRD:

```bash
node scripts/demo-builder/run-demo-builder.mjs --prd .product-flow/latest/prd.md
```

Each run should create a new timestamped folder. Do not overwrite old runs unless an explicit `--overwrite` option is implemented later.

## Clean Historical Runs

Preview old run folders:

```bash
find .demo-builder/runs -maxdepth 1 -type d | sort
```

Remove a specific old run:

```bash
rm -rf .demo-builder/runs/2026-05-04T12-30-00-000Z
```

Keep the latest run when cleaning manually.

## Common Errors

| Error | Meaning | Recovery |
| --- | --- | --- |
| `PRD not found` | No explicit or default PRD path exists. | Put a PRD in `.product-flow/latest/prd.md` or pass `--prd`. |
| `Cannot read PRD` | File exists but permissions or path are invalid. | Check the path and file permissions. |
| `Missing required PRD fields` | PRD is incomplete. | Review `prd_validation_report.md`; the run should still continue. |
| `Run directory creation failed` | `.demo-builder/runs` cannot be created. | Check filesystem permissions. |
| `No code changes generated` | Current run only produced planning artifacts. | Read `file_changes.json` and run an approved implementation pass later. |
| `Verification failed` | One or more output gates failed. | Open `verification_report.md` and follow recovery steps. |
