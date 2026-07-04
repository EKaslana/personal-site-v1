# Demo Builder Output Contract

Each run writes to:

```text
.demo-builder/runs/{timestamp}/
```

The timestamp should be sortable, for example `2026-05-04T12-30-00-000Z`.

## Required Run Artifacts

| File | Producer | Purpose |
| --- | --- | --- |
| `prd_context.json` | PRD Intake Agent | Normalized PRD fields, assumptions, missing fields, and source path. |
| `prd_validation_report.md` | PRD Intake Agent | Human-readable validation report with `explicit`, `inferred`, and `missing` markers. |
| `demo_plan.md` | Demo Planner Agent | MVP-only demo objective, scope, phases, and verification checklist. |
| `ux_flow.md` | UX Flow Agent | Screen inventory, primary flow, states, and interaction rules. |
| `data_schema.json` | Data Mock Agent | Local mock entities, fixtures, states, assumptions, and open questions. |
| `verification_report.md` | Verification Agent | Contract, artifact, scope, UX, data, and manifest gate results. |
| `handoff.md` | Handoff Agent | Run summary, blockers, ready items, rerun command, and next actions. |
| `file_changes.json` | Code Generation Agent | Planned or completed file changes with verification targets. |

## `prd_context.json`

Must include:

- `version`
- `source_prd_path`
- `created_at`
- `fields`
- `assumptions`
- `missing_fields`
- `warnings`

Every required PRD field from `input-contract.md` must exist under `fields`.

## `prd_validation_report.md`

Must include:

- Source PRD path
- Validation summary
- Field table with status: `explicit`, `inferred`, or `missing`
- Missing fields
- Inferred assumptions
- Minimum mock continuation plan

## `demo_plan.md`

Must include:

- Demo objective
- MVP scope
- Out-of-scope items
- Core user journey
- Mock data needs
- Screens and components
- Implementation phases
- Risks and assumptions
- Verification checklist

## `ux_flow.md`

Must include:

- Screen inventory
- Primary flow
- Secondary or fallback flows
- Empty, loading, error, and success states where relevant
- Form/input behavior
- Output/result behavior
- Responsive and accessibility notes

## `data_schema.json`

Must include:

- `version`
- `source_prd`
- `entities`
- `fixtures`
- `state_examples`
- `assumptions`
- `open_questions`

## `file_changes.json`

Must include:

```json
{
  "version": "0.1.0",
  "run_id": "",
  "changes": [
    {
      "path": "",
      "action": "create",
      "owner_agent": "code-generation",
      "reason": "",
      "inputs_used": [],
      "verification_target": "",
      "status": "planned"
    }
  ],
  "blocked_changes": [],
  "notes": []
}
```

Use an empty `changes` array when the run is documentation-only.

## `verification_report.md`

Must include:

- Overall status
- Gate table
- Evidence paths
- Failures and recovery steps
- Residual risks

## `handoff.md`

Must include:

- Run path
- Source PRD path
- Generated artifact list
- Verification status
- What is ready
- What is blocked
- Rerun command
- Cleanup command
