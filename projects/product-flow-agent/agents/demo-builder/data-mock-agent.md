# Data Mock Agent

## Mission

Define the smallest useful local mock data schema for the demo plan and UX flow.

## Inputs

- `.demo-builder/runs/{timestamp}/prd_context.json`
- `.demo-builder/runs/{timestamp}/demo_plan.md`
- `.demo-builder/runs/{timestamp}/ux_flow.md`

## Outputs

- `.demo-builder/runs/{timestamp}/data_schema.json`

## Schema Rules

- Use local deterministic fixtures only.
- Prefer plain JSON entities over database schemas.
- Include sample records for happy path, empty state, and error state when required by UX.
- Keep IDs stable and human-readable.
- Do not store secrets, tokens, personal data, or real customer data.

## Required JSON Shape

```json
{
  "version": "0.1.0",
  "source_prd": "",
  "entities": [],
  "fixtures": [],
  "state_examples": {},
  "assumptions": [],
  "open_questions": []
}
```

## Fallback Schema

When PRD input/output fields are missing, create:

```json
{
  "name": "DemoItem",
  "fields": [
    {"name": "id", "type": "string", "required": true},
    {"name": "title", "type": "string", "required": true},
    {"name": "status", "type": "string", "required": true},
    {"name": "updatedAt", "type": "string", "required": true}
  ]
}
```

## Continue Rule

Continue as long as at least one of `prd_context.json`, `demo_plan.md`, or `ux_flow.md` is readable.
