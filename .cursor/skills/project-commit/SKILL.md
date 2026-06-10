---
name: project-commit
description: Use when the user asks to commit, create a commit, or write a commit message. Drafts a clear git commit from the current diff; does not run unless committing is requested.
---

# Project Commit

Use this skill only when the user wants to commit.

## Before Committing

1. Inspect what will be committed:

```bash
git status --short
git diff --cached
git diff
```

2. Stage only files that belong to this logical change. Do not include unrelated dirty files.

3. If the change touches generated client or models, confirm follow-through is already done (`generate-client.sh`, Alembic migration) or call it out in the message body.

## Message Style

- One commit = one logical change.
- Subject in imperative mood: *Add …*, *Fix …*, *Update …*
- Prefer English for the subject line.
- First line: what changed. Body (optional): why, trade-offs, or `Refs #123`.
- Sentence case is fine. No required `feat:` / `fix:` prefix.

## Examples

```text
Add Cursor AI coding skills, Trellis specs, and team workflow.

Adapt template into internal full-stack starter for cross-stack engineers.

Refactor frontend to React Router, SWR, and Ant Design.
```

```text
Fix empty item list shown while data is still loading.

Regenerate frontend client after items search API change.
```

## Commit

Only create the commit when the user explicitly asks. Use a HEREDOC for the message:

```bash
git commit -m "$(cat <<'EOF'
Subject line here.

Optional body when needed.
EOF
)"
```

After commit, run `git status` to confirm success.
