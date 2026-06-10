#! /usr/bin/env bash

# Canonical backend checks. Docs, skills, pre-commit, and CI should call this
# script instead of hard-coding the underlying commands.
#
# Usage:
#   bash scripts/check-backend.sh              # ruff + mypy + pytest
#   bash scripts/check-backend.sh --lint-only  # ruff + mypy (no database needed)

set -e
set -x

cd "$(dirname "$0")/../backend"

uv run ruff check app tests
uv run mypy app

if [ "${1:-}" != "--lint-only" ]; then
    uv run pytest
fi
