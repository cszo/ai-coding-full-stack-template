---
name: project-before-dev
description: Use before non-trivial code edits in this template to read the small set of project specs, inspect dirty files, and identify required follow-through such as migrations or generated client updates.
---

# Project Before Dev

Use this skill before non-trivial source-code edits.

## Read First

- `.trellis/spec/index.md`
- Relevant specs selected by the index:
  - `.trellis/spec/backend.md`
  - `.trellis/spec/frontend.md`
  - `.trellis/spec/fullstack.md`
- `README.md`
- `doc/PROJECT_ARCHITECTURE.md`

## Do

1. Run or inspect `git status --short` before editing.
2. Identify unrelated dirty files and avoid touching them.
3. Read only the relevant project specs.
4. Confirm required follow-through:
   - Alembic migration for database schema change.
   - OpenAPI client generation for backend API contract change.
   - Playwright or visual check for user-facing frontend flow.
5. Proceed with the smallest coherent implementation.

## Guardrails

The non-negotiable rules live in `.trellis/spec/index.md` (single source of truth). Read them there; do not rely on memory.
