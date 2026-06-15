# FOSS Spec Index

Keep this spec library small. It exists for project-specific rules that models and humans must not forget.

## Source of Truth

`.trellis/spec` is the single source of truth for project rules. `.cursor/rules/*.mdc`, `.cursor/skills/*`, and `doc/AI_CODING.md` are derived summaries and routing layers: when a rule changes here, those files must be synced in the same change. When they disagree, this spec wins.

## Read By Change Surface

- Backend changes: `.trellis/spec/backend.md`
- Frontend changes: `.trellis/spec/frontend.md`
- API contract, Docker, scripts, generated client, or cross-stack changes: `.trellis/spec/fullstack.md`

## Non-Negotiable Rules

- Do not hand-edit `frontend/src/client`.
- Database schema changes require Alembic migrations.
- Backend API changes consumed by frontend require `bash scripts/generate-client.sh`.
- Frontend data fetching uses SWR and generated client services.
- Frontend UI uses Ant Design.
- Routes remain centralized in `frontend/src/app/App.tsx`.
- Secrets and environment-specific values must not be committed.
- Unrelated dirty files must not be included in task work.

The first two rules are also enforced mechanically by `scripts/check-generated-sync.sh` (wired into pre-commit and CI).
