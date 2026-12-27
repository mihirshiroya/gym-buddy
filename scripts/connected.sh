#!/usr/bin/env bash
# Local Compose only. Use an isolated, short-lived database.
set -euo pipefail
run_suite() (
export TEST_DATABASE="buddy_test_$(date +%s)_${BASHPID}" PORT="${TEST_PORT:-3120}"
export DATABASE_URL="postgresql://postgres:${POSTGRES_PASSWORD:-localonly}@127.0.0.1:5432/$TEST_DATABASE"
unset FOOD_CATALOGUE_PATH
export COACH_ENABLED=0
export SERVE_WEB=1 GYM_SAMPLE_CATALOGUE=1 CATALOGUE_EDITOR_UID=local:editor-fixture NODE_ENV=test
db() { docker compose exec -T db "$@"; }
test -s apps/mobile/dist/index.html
if curl -s -o /dev/null "http://127.0.0.1:$PORT"; then echo "Port in use"; exit 1; fi
db createdb -U postgres "$TEST_DATABASE"
cleanup(){
  if [[ -n ${server:-} ]]; then
    kill -TERM "$server" 2>/dev/null || true
    wait "$server" || true
  fi
  db dropdb --force -U postgres "$TEST_DATABASE"
}
trap cleanup EXIT
(cd apps/api && exec node --import tsx server.ts) &
server=$!
for n in {1..40}; do
  kill -0 "$server"
  if curl -fs "http://127.0.0.1:$PORT/v1/health" >/dev/null;then break;fi
  sleep 1
done
for suite in "$@"; do
  python "scripts/$suite.py"
done
)
# Each group has its own catalogue, accounts and loopback request budget.
run_suite connected
run_suite plus editor
run_suite kitchen guest
run_suite navigation
