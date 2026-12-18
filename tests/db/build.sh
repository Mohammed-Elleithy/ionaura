#!/bin/bash
# Build a fresh test database from schema.sql + every migration, in order. Usage: tests/db/build.sh "<psql connection args>" dbname
set -e
R=$(cd "$(dirname "$0")/../.." && pwd); C="$1"; DB=${2:-ionaura_test}
psql $C -d postgres -q -c "drop database if exists $DB" -c "create database $DB"
run(){ psql $C -d $DB -q -v ON_ERROR_STOP=1 -f "$1" >/dev/null 2>/tmp/dberr || { echo "FAILED: $1"; grep -v NOTICE /tmp/dberr | head -5; exit 1; }; }
run "$R/tests/db/stubs.sql"
grep -vi "^ *create extension" "$R/schema.sql" > /tmp/schema.sql; run /tmp/schema.sql
for v in $(ls "$R"/migration_v*.sql | sed 's/.*migration_v\([0-9]*\).sql/\1/' | sort -n); do
  [ "$v" = 16 ] && continue   # v16 (in-database backup) was never applied
  f="$R/migration_v$v.sql"; grep -vi "^ *create extension" "$f" > /tmp/mig.sql; run /tmp/mig.sql
  [ "$v" = 8 ] && [ -f "$R/storage.sql" ] && run "$R/storage.sql"
done
echo "built $DB"
