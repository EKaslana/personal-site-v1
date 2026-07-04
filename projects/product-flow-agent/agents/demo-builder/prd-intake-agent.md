# PRD Intake Agent

## Mission

Find the PRD, normalize it into a stable context object, and make missing information visible without stopping the demo builder.

## Inputs

- Explicit CLI path from `--prd`, when provided.
- Fallback paths, in order:
  - `docs/prd.md`
  - `docs/PRD.md`
  - `product-flow/outputs/prd.md`
  - `.product-flow/latest/prd.md`

## Outputs

- `.demo-builder/runs/{timestamp}/prd_context.json`
- `.demo-builder/runs/{timestamp}/prd_validation_report.md`

## Required Fields

- Product name: `product_name`
- Product goal: `product_goal`
- Target users: `target_users`
- Problem definition: `problem_definition`
- MVP features: `mvp_features`
- User flow: `user_flow`
- Inputs: `inputs`
- Outputs: `outputs`
- Constraints: `constraints`
- Non-MVP features: `non_mvp_features`
- Future extensions: `future_extensions`

## Normalization Rules

- Preserve source wording where possible.
- Convert headings, bullet lists, and tables into JSON arrays or strings.
- Support common aliases, such as `目标用户` for target users and `MVP范围` for MVP features.
- Every normalized field must include:
  - `value`
  - `status`: `explicit`, `inferred`, or `missing`
  - `evidence`: source heading, line summary, or inference reason

## Missing Field Handling

- Do not fail when required fields are missing.
- Add each missing field to `prd_validation_report.md`.
- For minimum mock continuation:
  - Infer `product_name` from filename or first heading when possible.
  - Infer `product_goal` from problem definition when possible.
  - Infer a single MVP workflow when no MVP feature list exists.
  - Leave risky assumptions as `missing`, not inferred.

## Stop Conditions

- Stop only when no PRD file can be found or the selected PRD cannot be read.
- Do not stop for incomplete PRD content.
