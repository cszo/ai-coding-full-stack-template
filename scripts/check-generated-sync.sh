#! /usr/bin/env bash

# Mechanical guardrails for rules that prompt text alone cannot enforce:
#
#   1. frontend/src/client is generated output. A diff touching it must also
#      touch frontend/openapi.json, which proves it came from
#      `bash scripts/generate-client.sh` rather than a hand edit.
#   2. backend/app/models.py contains SQLModel table models. A diff touching it
#      must include a migration under backend/app/alembic/versions/.
#      For changes that only touch non-table API schemas, bypass with
#      SKIP_MIGRATION_CHECK=1.
#
# Usage:
#   bash scripts/check-generated-sync.sh             # working tree vs HEAD
#   bash scripts/check-generated-sync.sh --staged    # staged files (pre-commit)
#   bash scripts/check-generated-sync.sh <git-range> # CI, e.g. origin/main...HEAD

set -e

cd "$(dirname "$0")/.."

MODE="${1:-}"

if [ "$MODE" = "--staged" ]; then
    CHANGED="$(git diff --cached --name-only)"
elif [ -n "$MODE" ]; then
    CHANGED="$(git diff --name-only "$MODE")"
else
    # Working tree mode must also see untracked files (e.g. new migrations).
    CHANGED="$(git diff --name-only HEAD; git ls-files --others --exclude-standard)"
fi

FAILED=0

if printf '%s\n' "$CHANGED" | grep -q '^frontend/src/client/'; then
    if ! printf '%s\n' "$CHANGED" | grep -q '^frontend/openapi\.json$'; then
        echo "ERROR: frontend/src/client changed without frontend/openapi.json." >&2
        echo "  frontend/src/client is generated output and must not be hand-edited." >&2
        echo "  Revert the manual edits and run: bash scripts/generate-client.sh" >&2
        FAILED=1
    fi
fi

if printf '%s\n' "$CHANGED" | grep -q '^backend/app/models\.py$'; then
    if ! printf '%s\n' "$CHANGED" | grep -q '^backend/app/alembic/versions/'; then
        if [ "${SKIP_MIGRATION_CHECK:-0}" != "1" ]; then
            echo "ERROR: backend/app/models.py changed without a new Alembic migration." >&2
            echo "  Database schema changes require a migration under backend/app/alembic/versions/." >&2
            echo "  Create one with:" >&2
            echo "    docker compose exec backend alembic revision --autogenerate -m \"Describe change\"" >&2
            echo "  If this change only touches non-table API schemas, re-run with SKIP_MIGRATION_CHECK=1." >&2
            FAILED=1
        fi
    fi
fi

if [ "$FAILED" -ne 0 ]; then
    exit 1
fi

echo "check-generated-sync: OK"
