# Full-Stack Spec

This file contains cross-layer rules and verification guidance for the template.

## OpenAPI Contract

- FastAPI schemas and route declarations are the source of truth.
- `frontend/src/client` is generated output. Do not hand-edit it.
- Run `bash scripts/generate-client.sh` after backend API contract changes.
- Regenerate after changes to paths, methods, query parameters, request bodies, response models, tags, or operation names.
- If generated service/type names are awkward, fix backend route/schema naming and regenerate.
- Frontend pages should consume generated services through feature hooks.
- `scripts/check-generated-sync.sh` (pre-commit and CI) rejects hand edits to `frontend/src/client` and model changes without migrations.

## Verification Matrix

CI (`.gitlab-ci.yml`) runs these same scripts, so keep commands inside the scripts, not copied into docs.

Backend-only:

```bash
bash scripts/check-backend.sh
```

Frontend-only:

```bash
bash scripts/check-frontend.sh
```

User-facing frontend flow:

```bash
bash scripts/check-frontend.sh --e2e
```

API contract change:

```bash
bash scripts/generate-client.sh
bash scripts/check-generated-sync.sh
```

Docker/environment change:

```bash
docker compose up -d --build
docker compose ps
curl -fsS http://localhost:8000/api/v1/utils/health-check/
```

Full-stack confidence:

```bash
bash scripts/test.sh
```

## Handoff Rules

- State what changed.
- State what was verified.
- State what was not verified and why.
- Mention any generated client or migration follow-through.
- Keep unrelated dirty files out of the task.
