# SynfraCore — shared helpers for throwaway Postgres 17 containers.
# Sourced by scripts/db/check-db-drift.sh and
# scripts/backup/drill/relink-cascade-test.sh. Never connects anywhere but
# a container it started itself (docker run --network none): there is no
# connection-string input at all.
#
#   scratch_start <container>              start postgres:17-alpine, wait until ready
#   scratch_stop  <container>              remove it
#   scratch_q     <container> <db> [psql args...]   psql inside it (stdin = SQL)
#   scratch_expected <container> <db> [with-proposed | before:NNNN]
#       compat roles + supabase/schema/baseline.sql + every migration whose
#       header says "status: applied" (and "proposed" ones too with
#       with-proposed), in number order; before:NNNN = baseline + every
#       migration numbered below NNNN (the state migration NNNN was written
#       against)
#   scratch_from_dump <container> <db> <dump-file>
#       compat roles, then a schema-only pg_dump file loaded as-is
#   scratch_migrations [with-proposed | before:NNNN]   print the migration files that apply
#   scratch_dump  <container> <db>         schema-only pg_dump of public, minus the
#       per-run lines (\restrict key, "Dumped from/by"); filtered inside the
#       container so CR bytes survive (a Windows/MSYS grep drops them)

SCRATCH_REPO="${SCRATCH_REPO:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"

scratch_start() {
  local c="$1" pw
  pw="$(head -c 18 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  docker rm -f "$c" >/dev/null 2>&1 || true
  docker run -d --name "$c" --network none -e POSTGRES_PASSWORD="$pw" postgres:17-alpine >/dev/null
  local i
  for i in $(seq 1 60); do docker exec "$c" pg_isready -U postgres >/dev/null 2>&1 && break; sleep 1; done
  sleep 2
  docker exec "$c" pg_isready -U postgres >/dev/null 2>&1 || { echo "scratch postgres did not start" >&2; return 1; }
}

scratch_stop() { docker rm -f "$1" >/dev/null 2>&1 || true; }

scratch_q() { local c="$1" db="$2"; shift 2; docker exec -i "$c" psql -X -q -U postgres -d "$db" "$@"; }

# Supabase roles + auth.jwt() on plain Postgres, then the compat file's own
# default privileges are removed again, so only the SQL loaded afterwards
# decides who is granted what.
scratch_platform() {
  local c="$1" db="$2"
  if [[ "$db" != postgres ]]; then
    scratch_q "$c" postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"$db\"" >/dev/null
  fi
  scratch_q "$c" "$db" -v ON_ERROR_STOP=1 < "$SCRATCH_REPO/scripts/backup/sql/supabase-compat.sql" >/dev/null 2>&1
  scratch_q "$c" "$db" -v ON_ERROR_STOP=1 >/dev/null <<'SQL'
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES    FROM service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM service_role;
SQL
}

scratch_migrations() {
  local with="${1:-}" f status num
  for f in "$SCRATCH_REPO"/supabase/migrations/[0-9][0-9][0-9][0-9]_*.sql; do
    [[ -f "$f" ]] || continue
    # before:NNNN = every migration numbered below NNNN, whatever its status
    # (to rebuild the state a migration was written against).
    if [[ "$with" == before:* ]]; then
      num="$(basename "$f" | cut -c1-4)"
      if (( 10#$num < 10#${with#before:} )); then echo "$f"; fi
      continue
    fi
    status="$(grep -m1 -oE '^-- status: (applied|proposed)' "$f" | awk '{print $3}')"
    case "$status" in
      applied) echo "$f" ;;
      proposed) if [[ "$with" == with-proposed ]]; then echo "$f"; fi ;;
      *) echo "migration without a '-- status: applied|proposed' line: $f" >&2; return 1 ;;
    esac
  done
}

scratch_expected() {
  local c="$1" db="$2" with="${3:-}" f files
  scratch_platform "$c" "$db"
  scratch_q "$c" "$db" -v ON_ERROR_STOP=1 < "$SCRATCH_REPO/supabase/schema/baseline.sql" >/dev/null
  files="$(scratch_migrations "$with")" || return 1
  for f in $files; do
    scratch_q "$c" "$db" -v ON_ERROR_STOP=1 < "$f" >/dev/null 2>&1 \
      || { echo "migration failed on the scratch database: ${f#$SCRATCH_REPO/}" >&2; return 1; }
  done
}

scratch_dump() {
  docker exec "$1" sh -c "pg_dump -U postgres --schema-only --schema=public --no-owner '$2' \
    | grep -vE '^\\\\(un)?restrict |^-- Dumped (from|by) '; true"
}

scratch_from_dump() {
  local c="$1" db="$2" dump="$3"
  scratch_platform "$c" "$db"
  # The public schema exists in every new database; the dump's plain
  # CREATE SCHEMA public would fail there. Everything else is loaded as-is:
  # the edit runs inside the container (busybox sed, byte-exact), because
  # a Windows (MSYS) sed can drop the CR bytes inside function bodies.
  docker exec -i "$c" sh -c "sed 's/^CREATE SCHEMA public;\$/CREATE SCHEMA IF NOT EXISTS public;/' \
    | psql -X -q -U postgres -d '$db' -v ON_ERROR_STOP=1" < "$dump" >/dev/null
}
