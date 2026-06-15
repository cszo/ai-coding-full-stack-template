---
name: project-backend
description: "Use for backend FastAPI work in this template: routes, SQLModel schemas, CRUD helpers, auth/permission checks, settings, email/token utilities, backend tests, and API contract shape."
---

# Project Backend

Use this skill when work touches `backend/app/**`, `backend/tests/**`, or backend API behavior.

Project rules live in `.trellis/spec` (single source of truth). This skill only routes you there and lists the checks.

## Read First

- `.trellis/spec/index.md`
- `.trellis/spec/backend.md`
- `doc/PROJECT_ARCHITECTURE.md`

## When It Implies Other Skills

- Database table changes: use `project-database`.
- Backend API contract consumed by frontend: use `project-openapi`.
- End of task: use `project-check`.

## Checks

```bash
bash scripts/check-backend.sh              # ruff + mypy + pytest
bash scripts/check-backend.sh --lint-only  # ruff + mypy only
```

Run focused tests first when iterating:

```bash
cd backend
uv run pytest tests/api/routes/test_items.py
```
