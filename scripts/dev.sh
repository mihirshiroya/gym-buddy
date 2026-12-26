#!/usr/bin/env bash
# Local development with a disposable database and sample content.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "${NODE_ENV:-}" == production ]]; then
  echo "Use the production deployment configuration." >&2
  exit 1
fi
docker compose up -d --wait db
export DATABASE_URL="postgresql://postgres:${POSTGRES_PASSWORD:-localonly}@127.0.0.1:5432/postgres"
export GYM_SAMPLE_CATALOGUE=1 SERVE_WEB=1 COACH_ENABLED=0 PORT="${PORT:-3100}"
unset EXPO_PUBLIC_API_URL EXPO_PUBLIC_DEMO
(
  cd apps/mobile
  EXPO_OFFLINE=1 CI=1 node_modules/.bin/expo export -p web --max-workers 3
)
echo "Connected web app at http://127.0.0.1:$PORT"
cd apps/api
exec node --import tsx server.ts
