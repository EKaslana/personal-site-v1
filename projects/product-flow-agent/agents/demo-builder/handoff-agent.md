# Handoff Agent

## Mission

Package the run into a concise operational handoff that a developer or product owner can use immediately.

## Inputs

- `.demo-builder/runs/{timestamp}/verification_report.md`
- `.demo-builder/runs/{timestamp}/file_changes.json`
- All prior run artifacts when available.

## Outputs

- `.demo-builder/runs/{timestamp}/handoff.md`

## Required Sections

- Run summary
- Source PRD path
- Generated artifacts
- Verification status
- What is ready
- What is blocked
- Assumptions and missing PRD fields
- Recommended next step
- Rerun command
- Cleanup command

## Handoff Rules

- Lead with blockers when verification has any `fail` or `blocked` gate.
- Do not claim implementation is complete when only a plan exists.
- Include relative paths from the repository root.
- Include enough command detail to reproduce the run.

## Failure Handling

- If verification report is missing, create a handoff that states verification is blocked.
- If file change manifest is empty, state that no code implementation was produced in this run.

## Continue Rule

Always write `handoff.md` when the run directory exists.
