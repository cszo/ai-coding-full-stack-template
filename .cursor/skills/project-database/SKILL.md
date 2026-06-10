---
name: project-database
description: "Use for database schema changes in this template: SQLModel table fields, relationships, indexes, constraints, defaults, ownership/cascade behavior, data backfills, and Alembic migrations."
---

# Project Database

Use this skill when work changes database shape or migration behavior.

Project rules live in `.trellis/spec` (single source of truth). This skill only routes you there and lists the commands.

## Read First

- `.trellis/spec/index.md`
- `.trellis/spec/backend.md` (Database Rules section)
- `.trellis/spec/fullstack.md`

## When It Implies Other Skills

- Database changes that affect public API schemas: use `project-openapi`.
- End of task: use `project-check`.

## Commands

```bash
docker compose exec backend alembic revision --autogenerate -m "Describe change"
docker compose exec backend alembic upgrade head
```

Backend checks:

```bash
bash scripts/check-backend.sh
```

`scripts/check-generated-sync.sh` (pre-commit and CI) fails when `backend/app/models.py` changes without a migration.
