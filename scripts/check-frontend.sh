#! /usr/bin/env bash

# Canonical frontend checks. Docs, skills, pre-commit, and CI should call this
# script instead of hard-coding the underlying commands or the bun version.
#
# Usage:
#   bash scripts/check-frontend.sh        # lint + build
#   bash scripts/check-frontend.sh --e2e  # lint + build + Playwright tests
#                                         # (requires the stack running)
#
# Override the bun launcher if bun is installed natively (e.g. in CI):
#   BUN_RUN=bun bash scripts/check-frontend.sh

set -e
set -x

cd "$(dirname "$0")/.."

BUN_RUN="${BUN_RUN:-npx --yes bun@1.3.12}"

$BUN_RUN run --filter frontend lint
$BUN_RUN run --filter frontend build

if [ "${1:-}" = "--e2e" ]; then
    $BUN_RUN run --filter frontend test
fi
