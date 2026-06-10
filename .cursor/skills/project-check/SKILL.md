---
name: project-check
description: Use after implementation to review the diff against project specs, run the right checks, fix clear failures, and report verification status. Also covers repeated-failure root-cause analysis and occasional spec updates.
---

# Project Check

Use this skill before handing work back.

## Read First

- `.trellis/spec/index.md`
- `.trellis/spec/fullstack.md`
- Relevant layer specs based on changed files.

## Do

1. Inspect changed files:

```bash
git status --short
git diff --name-only HEAD
```

2. Run the mechanical sync check:

```bash
bash scripts/check-generated-sync.sh
```

3. Check for:
   - unrelated files in the diff
   - permission or ownership gaps
   - missing loading/error/empty states in UI changes

4. Run checks from the verification matrix in `.trellis/spec/fullstack.md` based on the changed surface (`scripts/check-backend.sh`, `scripts/check-frontend.sh`).

5. Fix clear failures and rerun the affected check.

6. If the same failure repeats, stop broad editing and identify:
   - symptom
   - root cause
   - smallest safe fix
   - prevention rule or test

7. Update `.trellis/spec` only when the task reveals a durable team rule. Spec changes are team rules: call them out explicitly in the handoff so a human reviews them.

8. Report:
   - changed files
   - checks run
   - checks skipped and why
   - remaining risk
