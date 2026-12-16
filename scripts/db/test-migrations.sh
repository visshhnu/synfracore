#!/usr/bin/env bash
# SynfraCore — scratch test for database migrations (never production).
#
#   bash scripts/db/test-migrations.sh            # every "status: proposed" migration
#   bash scripts/db/test-migrations.sh 0002 0003  # just these
#
# One throwaway postgres:17-alpine container, no network, no connection
# string. For each migration NNNN, on its own database:
#   1. build the state it was written against: baseline + every migration
#      numbered below NNNN (scratch_expected ... before:NNNN);
#   2. run scripts/db/migration-checks/NNNN.pre.sql if it exists;
#   3. apply the migration TWICE (idempotent), ON_ERROR_STOP;
#   4. run scripts/db/migration-checks/NNNN.post.sql if it exists (it
#      RAISEs on any failure);
#   5. apply its rollback: the public-schema pg_dump must be byte-identical
#      to the one taken before step 3;
#   6. apply the migration again (re-apply after rollback) + post checks.
# Finally all migrations together: baseline + applied + proposed, in order.
set -Eeuo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
source "$REPO/scripts/db/scratch-lib.sh"
C="synfra-migtest-$$"
WORK="$(mktemp -d)"
cleanup() { scratch_stop "$C"; rm -rf "$WORK"; }
trap cleanup EXIT
T0=$(date +%s%N)

nums=("$@")
if [[ ${#nums[@]} -eq 0 ]]; then
  for f in "$REPO"/supabase/migrations/[0-9][0-9][0-9][0-9]_*.sql; do
    grep -qE '^-- status: proposed$' "$f" && nums+=("$(basename "$f" | cut -c1-4)")
  done
fi
[[ ${#nums[@]} -gt 0 ]] || { echo "test-migrations: no proposed migrations"; exit 0; }

scratch_start "$C"
dump() { docker exec "$C" pg_dump -U postgres --schema-only --schema=public --no-owner "$1" | grep -vE '^\\(un)?restrict |^-- Dumped (from|by) ' || true; }
fail() { echo "TEST FAIL [$1]: $2"; exit 1; }

for n in "${nums[@]}"; do
  mig="$(ls "$REPO"/supabase/migrations/"$n"_*.sql 2>/dev/null | head -1)"
  [[ -f "$mig" ]] || fail "$n" "no such migration"
  rb="$REPO/supabase/migrations/rollback/$(basename "$mig")"
  [[ -f "$rb" ]] || fail "$n" "no rollback file"
  db="m$n"
  pre="$REPO/scripts/db/migration-checks/$n.pre.sql"
  post="$REPO/scripts/db/migration-checks/$n.post.sql"
  echo "== $n $(basename "$mig")"
  scratch_expected "$C" "$db" "before:$n"
  [[ -f "$pre" ]] && { scratch_q "$C" "$db" -v ON_ERROR_STOP=1 < "$pre" >/dev/null || fail "$n" "pre checks"; }
  dump "$db" > "$WORK/$n.before.sql"
  scratch_q "$C" "$db" -v ON_ERROR_STOP=1 < "$mig" > /dev/null 2>"$WORK/$n.err" || { cat "$WORK/$n.err"; fail "$n" "migration failed"; }
  scratch_q "$C" "$db" -v ON_ERROR_STOP=1 < "$mig" > /dev/null 2>"$WORK/$n.err" || { cat "$WORK/$n.err"; fail "$n" "second run failed (not idempotent)"; }
  echo "  PASS applied twice"
  if [[ -f "$post" ]]; then
    if scratch_q "$C" "$db" -v ON_ERROR_STOP=1 < "$post" >/dev/null 2>"$WORK/$n.post"; then
      sed -n 's/^.*WARNING:  /  /p' "$WORK/$n.post"
    else
      cat "$WORK/$n.post"; fail "$n" "post checks"
    fi
  fi
  dump "$db" > "$WORK/$n.after.sql"
  echo "  schema change: $(diff "$WORK/$n.before.sql" "$WORK/$n.after.sql" | grep -c '^[<>]' || true) pg_dump lines"
  scratch_q "$C" "$db" -v ON_ERROR_STOP=1 < "$rb" > /dev/null 2>"$WORK/$n.err" || { cat "$WORK/$n.err"; fail "$n" "rollback failed"; }
  dump "$db" > "$WORK/$n.rolledback.sql"
  cmp -s "$WORK/$n.before.sql" "$WORK/$n.rolledback.sql" \
    || { diff -u "$WORK/$n.before.sql" "$WORK/$n.rolledback.sql" | head -40; fail "$n" "rollback did not restore the schema byte for byte"; }
  echo "  PASS rollback: public schema byte-identical to before"
  scratch_q "$C" "$db" -v ON_ERROR_STOP=1 < "$mig" > /dev/null 2>&1 || fail "$n" "re-apply after rollback failed"
  [[ -f "$post" ]] && { scratch_q "$C" "$db" -v ON_ERROR_STOP=1 < "$post" >/dev/null 2>&1 || fail "$n" "post checks after re-apply"; }
  echo "  PASS re-applied after rollback"
done

scratch_expected "$C" all with-proposed || fail all "baseline + applied + proposed, in order"
echo "== all: baseline + applied + proposed migrations apply in order: PASS"
echo "test-migrations: ALL PASS (${nums[*]}; $(( ($(date +%s%N) - T0) / 1000000 )) ms, postgres $(scratch_q "$C" postgres -At -c 'show server_version'))"
