---
name: project-frontend
description: "Use for frontend React work in this template: pages, routes, layouts, SWR feature hooks, Ant Design UI, generated API consumption, auth-aware navigation, forms, tables, and Playwright coverage."
---

# Project Frontend

Use this skill when work touches `frontend/src/**`, `frontend/tests/**`, or user-facing frontend behavior.

Project rules live in `.trellis/spec` (single source of truth). This skill only routes you there and lists the checks.

## Read First

- `.trellis/spec/index.md`
- `.trellis/spec/frontend.md`
- `frontend/FRONTEND_CONVENTIONS.md`

## When It Implies Other Skills

- Missing or changed backend API: use `project-openapi`.
- End of task: use `project-check`.

## Checks

```bash
bash scripts/check-frontend.sh        # lint + build
bash scripts/check-frontend.sh --e2e  # lint + build + Playwright (stack must be running)
```
