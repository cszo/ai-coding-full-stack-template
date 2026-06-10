---
name: project-openapi
description: Use when backend API changes must be reflected in the frontend generated OpenAPI client, or when frontend code consumes generated services and types from frontend/src/client.
---

# Project OpenAPI

Use this skill for backend-to-frontend API contract work.

Project rules live in `.trellis/spec` (single source of truth). This skill only routes you there and lists the commands.

## Read First

- `.trellis/spec/index.md`
- `.trellis/spec/fullstack.md` (OpenAPI Contract section)
- `scripts/generate-client.sh`
- `frontend/openapi-ts.config.ts`

## Command

```bash
bash scripts/generate-client.sh
```

This writes `frontend/openapi.json`, regenerates `frontend/src/client`, and runs frontend lint.

`scripts/check-generated-sync.sh` (pre-commit and CI) fails when `frontend/src/client` changes without `frontend/openapi.json`, which catches hand edits.
