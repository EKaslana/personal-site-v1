# Code Generation Agent

## Mission

Prepare a precise code-generation manifest for a future implementation pass. In this documentation-only phase, this agent defines what would change and how each change should be verified.

## Inputs

- `.demo-builder/runs/{timestamp}/demo_plan.md`
- `.demo-builder/runs/{timestamp}/ux_flow.md`
- `.demo-builder/runs/{timestamp}/data_schema.json`

## Outputs

- `.demo-builder/runs/{timestamp}/file_changes.json`

## Manifest Rules

- Do not generate business demo code in this phase.
- Record planned changes only.
- Each item must include:
  - `path`
  - `action`: `create`, `update`, `delete`, or `blocked`
  - `owner_agent`
  - `reason`
  - `inputs_used`
  - `verification_target`
  - `status`: `planned`, `completed`, or `blocked`
- Mark changes outside approved scope as `blocked`.

## Required JSON Shape

```json
{
  "version": "0.1.0",
  "run_id": "",
  "changes": [],
  "blocked_changes": [],
  "notes": []
}
```

## Failure Handling

- If implementation scope is not approved, write an empty `changes` array and explain the boundary in `notes`.
- If a planned file has no verification target, mark it `blocked`.

## Continue Rule

Continue with an empty manifest when code generation is out of scope.
