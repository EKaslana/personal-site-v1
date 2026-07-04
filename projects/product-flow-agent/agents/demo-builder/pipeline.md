# Demo Builder Pipeline

Every run writes to `.demo-builder/runs/{timestamp}/`. The pipeline favors continuation with visible risk markers over hard failure, except when no PRD file can be found or read.

## Step 1: PRD Intake

- Agent: PRD Intake Agent
- Input files: PRD from `--prd`, `docs/prd.md`, `docs/PRD.md`, `product-flow/outputs/prd.md`, or `.product-flow/latest/prd.md`
- Output files: `prd_context.json`, `prd_validation_report.md`
- Judgment rules:
  - Prefer explicit `--prd` path when provided.
  - Normalize headings and common aliases into required PRD fields.
  - Mark extracted values as `source: explicit`.
  - Mark reasonable defaults as `source: inferred`.
  - Mark unavailable values as `source: missing`.
- Failure handling:
  - If no PRD can be found or read, stop and write an error summary to the console.
  - If fields are missing, continue after writing `prd_validation_report.md`.
- Continue allowed: yes for missing fields, no for missing PRD file.

## Step 2: Demo Planning

- Agent: Demo Planner Agent
- Input files: `prd_context.json`, `prd_validation_report.md`
- Output files: `demo_plan.md`
- Judgment rules:
  - Scope must include only MVP features that can be represented with local mock data.
  - Missing PRD fields must reduce scope instead of blocking the run.
  - Non-MVP and future extension items must stay out of the initial demo plan.
- Failure handling:
  - If product goal is missing, create a minimal demo objective from product name and problem definition.
  - If MVP features are missing, define a single placeholder workflow marked `inferred`.
- Continue allowed: yes.

## Step 3: UX Flow

- Agent: UX Flow Agent
- Input files: `prd_context.json`, `demo_plan.md`
- Output files: `ux_flow.md`
- Judgment rules:
  - Include primary happy path, empty state, loading state, error state, and completion state.
  - Each screen must map to at least one PRD goal, MVP feature, or inferred mock assumption.
  - Do not invent advanced flows beyond MVP scope.
- Failure handling:
  - If user flow is missing, generate a three-step mock flow: start, act, result.
  - Mark inferred flows in the assumptions section.
- Continue allowed: yes.

## Step 4: Data Mock Planning

- Agent: Data Mock Agent
- Input files: `prd_context.json`, `demo_plan.md`, `ux_flow.md`
- Output files: `data_schema.json`
- Judgment rules:
  - Define local mock entities only.
  - Use deterministic fixtures and simple IDs.
  - Include empty and error fixtures when the UX flow references those states.
- Failure handling:
  - If inputs or outputs are missing, create a minimal `DemoItem` schema with `id`, `title`, `status`, and `updatedAt`.
  - Record inferred schema fields in `data_schema.json.assumptions`.
- Continue allowed: yes.

## Step 5: Code Generation

- Agent: Code Generation Agent
- Input files: `demo_plan.md`, `ux_flow.md`, `data_schema.json`
- Output files: generated or updated demo code in the current project, plus `file_changes.json`
- Judgment rules:
  - Generate runnable MVP demo code from the intermediate artifacts.
  - Prefer the existing project stack.
  - If no frontend stack exists, create a minimal Vite + React + TypeScript project.
  - Do not introduce complex backend, database, auth, payment, or permission systems.
  - `file_changes.json` must include path, action, owner agent, reason, and verification target for each completed change.
  - Changes outside approved implementation scope must be marked `blocked`.
- Failure handling:
  - If code generation cannot safely write a file, record it in `blocked_changes` and continue to verification.
  - If the demo can be represented with mock frontend logic, use mock frontend logic instead of stopping.
- Continue allowed: yes.

## Step 6: Verification

- Agent: Verification Agent
- Input files: `file_changes.json`, `demo_plan.md`, `ux_flow.md`, `data_schema.json`
- Output files: `verification_report.md`
- Judgment rules:
  - Verify output contract completeness.
  - Verify required PRD fields are explicit, inferred, or missing.
  - Verify every planned file change has a verification target.
  - For future code runs, include install, build, runtime, and UI smoke checks.
- Failure handling:
  - Mark failed checks as `fail` with exact evidence and continue to handoff.
- Continue allowed: yes.

## Step 7: Handoff

- Agent: Handoff Agent
- Input files: `verification_report.md`, `file_changes.json`, all prior run artifacts
- Output files: `handoff.md`
- Judgment rules:
  - Include run path, source PRD path, generated artifacts, verification status, known gaps, rerun command, and next recommended action.
  - Do not claim code is implemented unless `file_changes.json` contains completed file changes and verification passed.
- Failure handling:
  - If verification failed, handoff must lead with blockers and exact recovery steps.
- Continue allowed: yes.
