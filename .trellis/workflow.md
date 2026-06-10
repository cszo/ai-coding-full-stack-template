# Project AI Coding Workflow

This workflow is intentionally small. Use skills only for project-specific rules and checks, not for generic reasoning the model already has.

## Daily Flow

1. Before non-trivial edits, use `project-before-dev`.
2. During implementation, use the relevant domain skill:
   - `project-backend`
   - `project-frontend`
   - `project-database`
   - `project-openapi`
3. Before handoff, use `project-check`.
4. When the user asks to commit, use `project-commit`.

## When To Skip Skills

- Simple Q&A.
- Tiny obvious edits with no project-specific implications.
- Pure explanation tasks.

## Spec Updates

Update `.trellis/spec` only when a task reveals a durable team rule. Do not add generic advice like "think carefully" or "summarize results"; the model already does that.
