# Project Cursor Skills

This directory contains project-local Cursor skills for AI Coding in this open-source full-stack FastAPI template.

The workflow is intentionally lightweight:

1. `project-before-dev`: read the relevant project specs before non-trivial edits.
2. Use a domain skill:
   - `project-backend`
   - `project-frontend`
   - `project-database`
   - `project-openapi`
3. `project-check`: review the diff, run appropriate checks, fix clear failures, and report verification.
4. `project-commit`: only when the user asks to commit — inspect the diff, draft the message, and create the commit.

Shared specs live in `.trellis/spec` and are the single source of truth for project rules. Skills are routing layers: they point to the specs and list canonical check scripts (`scripts/check-backend.sh`, `scripts/check-frontend.sh`, `scripts/check-generated-sync.sh`); they do not duplicate the rules. When a rule changes, update the spec first and sync any derived summaries.
