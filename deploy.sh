#!/usr/bin/env bash
#
# Check, commit everything and push. Vercel deploys the push.
#
#   ./deploy.sh                      # commit message: "update 2026-12-18 14:30"
#   ./deploy.sh "fix photos grid"    # your own message
#   SKIP_CHECKS=1 ./deploy.sh        # skip typecheck, lint and build
#
set -euo pipefail

cd "$(dirname "$0")"

message="${1:-update $(date '+%Y-%m-%d %H:%M')}"
branch="$(git rev-parse --abbrev-ref HEAD)"

if [ -z "$(git status --porcelain)" ]; then
  echo "Nothing to commit."
  exit 0
fi

if [ "${SKIP_CHECKS:-0}" != "1" ]; then
  echo "→ typecheck"
  npm run --silent typecheck
  echo "→ lint"
  npm run --silent lint
  echo "→ build"
  npm run --silent build >/dev/null
fi

git add -A

# Never ship secrets, even if .gitignore is changed by accident.
secrets="$(git diff --cached --name-only | grep -E '(^|/)\.env($|\.)' | grep -v '\.env\.example$' || true)"
if [ -n "$secrets" ]; then
  echo "✗ Refusing to commit env files:" >&2
  echo "$secrets" >&2
  git reset -q
  exit 1
fi

echo "→ commit on $branch: $message"
git commit -q -m "$message"

echo "→ push"
git push origin "$branch"

echo "✓ Pushed $(git rev-parse --short HEAD) to origin/$branch"
