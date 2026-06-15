# AI Coding Standard

This repository includes a lightweight Cursor AI Coding standard inspired by Trellis.

The rule: **skills should encode project-specific constraints, not generic model behavior**.

## Source of Truth

`.trellis/spec` is the single source of truth for project rules.

Everything else — `.cursor/rules/project-ai-coding-skills.mdc`, `.cursor/skills/*`, and this file — is a derived summary or routing layer. When a rule changes in `.trellis/spec`, sync the derived files in the same change. When files disagree, `.trellis/spec` wins.

The two most critical rules are also enforced mechanically by `scripts/check-generated-sync.sh`, wired into pre-commit and `.gitlab-ci.yml`:

- `frontend/src/client` diffs must come from `bash scripts/generate-client.sh` (proven by an accompanying `frontend/openapi.json` change).
- `backend/app/models.py` changes must ship with an Alembic migration.

## What Exists

- Team specs (source of truth): `.trellis/spec`
- Team workflow: `.trellis/workflow.md`
- Cursor skills: `.cursor/skills`
- Cursor routing rule: `.cursor/rules/project-ai-coding-skills.mdc`
- Canonical check scripts: `scripts/check-backend.sh`, `scripts/check-frontend.sh`, `scripts/check-generated-sync.sh`
- CI: `.gitlab-ci.yml` (runs the same check scripts)

## Daily Flow

For non-trivial work:

1. `project-before-dev`
   - Read `.trellis/spec/index.md` and only the affected layer specs.

2. Use the relevant domain skill:
   - Backend: `project-backend`
   - Frontend: `project-frontend`
   - Database: `project-database`
   - OpenAPI/generated client: `project-openapi`

3. `project-check`
   - Review changed files, run appropriate checks, fix clear failures, and report verification.

4. `project-commit` — only when the user asks to commit.

## Team Rules

The full rule set lives in `.trellis/spec/index.md` (Non-Negotiable Rules) and the layer specs. Highlights:

- Specs are committed project knowledge, not private prompt text.
- Cursor should read specs before meaningful edits.
- Backend API contracts are source of truth for generated frontend client.
- Do not hand-edit `frontend/src/client`.
- Database schema changes require Alembic migrations.
- Frontend features use React Router, SWR, and Ant Design.
- Verification guidance lives in `.trellis/spec/fullstack.md`.

## Minimal Prompt For Cursor

```text
Use the Project AI Coding standard in this repo:
- Read .trellis/spec/index.md and affected specs before non-trivial edits.
- Use project-backend, project-frontend, project-database, or project-openapi as relevant.
- Run project-check before handoff.
```

## Common Checks

Backend:

```bash
bash scripts/check-backend.sh
```

Frontend:

```bash
bash scripts/check-frontend.sh        # lint + build
bash scripts/check-frontend.sh --e2e  # + Playwright (stack must be running)
```

API client:

```bash
bash scripts/generate-client.sh
```

Generated-output and migration sync:

```bash
bash scripts/check-generated-sync.sh
```

Full stack:

```bash
bash scripts/test.sh
```
