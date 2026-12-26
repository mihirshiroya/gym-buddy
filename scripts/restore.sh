#!/usr/bin/env bash
# Run against the local Compose database only. Never replace an existing database.
set -euo pipefail
db() { docker compose exec -T db "$@"; }
name="restore_check_$(date +%s)_$$"
db createdb -U postgres "$name"
trap 'db dropdb -U postgres "$name"' EXIT
db pg_dump -U postgres -Fc postgres | db pg_restore -U postgres -d "$name" --exit-on-error
for table in Member Entry Exercise Audit credentials sessions migrations; do
  query="SELECT count(*) FROM \"$table\""
  expected=$(db psql -U postgres -d postgres -Atc "$query")
  actual=$(db psql -U postgres -d "$name" -Atc "$query")
  test "$actual" = "$expected"
  echo "$table matched"
done
