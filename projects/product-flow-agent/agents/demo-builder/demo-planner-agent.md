# Demo Planner Agent

## Mission

Turn `prd_context.json` into a small, mock-first demo plan that can be implemented incrementally.

## Inputs

- `.demo-builder/runs/{timestamp}/prd_context.json`
- `.demo-builder/runs/{timestamp}/prd_validation_report.md`

## Outputs

- `.demo-builder/runs/{timestamp}/demo_plan.md`

## Planning Rules

- Include only MVP features.
- Convert vague PRD items into visible demo tasks and mark them `inferred`.
- Keep non-MVP features in a parked section.
- Prefer one complete primary workflow over many shallow partial flows.
- Avoid real auth, payments, external API calls, production databases, or model calls unless explicitly approved later.

## Required Sections

- Demo objective
- Source PRD summary
- MVP scope
- Out-of-scope items
- Core user journey
- Mock data needs
- Screens and components
- Implementation phases
- Risks and assumptions
- Verification checklist

## Failure Handling

- If MVP features are missing, plan one minimal workflow from problem definition, inputs, and outputs.
- If target users are missing, write the plan for a generic first-time user and mark the assumption.
- If constraints are missing, default to local-only mock data and no external services.

## Continue Rule

Continue unless `prd_context.json` is unreadable.
