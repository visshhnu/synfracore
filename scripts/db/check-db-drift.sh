#!/usr/bin/env bash
# SynfraCore — database drift check (npm run check:db-drift).
#
#   npm run check:db-drift -- supabase/schema/prod-schema-YYYY-MM-DD.sql
#   npm run check:db-drift -- <dump> --with-proposed   # also apply "proposed" migrations
#
# Input: a SCHEMA-ONLY dump of production that the OWNER made (monthly
# command in docs/OPERATIONAL-GUIDE.md, "Database schema: source of truth
# and monthly drift check"). This script never connects to production and
# takes no connection string: it reads that one local file.
#
# What it does, in one throwaway postgres:17-alpine container (no network):
#   repo:  Supabase-like roles + supabase/schema/baseline.sql + every
#          supabase/migrations/NNNN_*.sql whose header says "status: applied"
#   prod:  Supabase-like roles + the owner's dump, as-is
#   then pg_dump --schema-only --schema=public --no-owner of BOTH with the
#   same pg_dump, and a byte-for-byte diff (only the per-dump "\restrict"
#   key lines and the "Dumped from/by" version lines are ignored), plus a
#   catalog comparison that names each difference.
# Exit 0: production == baseline + applied migrations. Exit 1: any
# difference at all (printed). Exit 2: bad input.
#
# Needs Docker. Not part of predeploy (it needs the owner's dump).
set -Eeuo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
source "$REPO/scripts/db/scratch-lib.sh"

DUMP=""; WITH=""
for a in "$@"; do
  case "$a" in
    --with-proposed) WITH=with-proposed ;;
    -h|--help) sed -n '2,22p' "${BASH_SOURCE[0]}"; exit 0 ;;
    *) [[ -z "$DUMP" ]] && DUMP="$a" || { echo "unexpected argument: $a" >&2; exit 2; } ;;
  esac
done
[[ -n "$DUMP" ]] || { echo "usage: npm run check:db-drift -- <schema-only dump file> [--with-proposed]" >&2; exit 2; }
[[ -f "$DUMP" ]] || { echo "no such file: $DUMP" >&2; exit 2; }

# The file must be a schema-only pg_dump: no rows, no sequence values, no
# connection string. Refuse anything else rather than load it.
head -c 4096 "$DUMP" | grep -q '^-- PostgreSQL database dump' \
  || { echo "not a pg_dump plain-text file: $DUMP" >&2; exit 2; }
if grep -qE '^(COPY [^ ]+ .*FROM stdin;|INSERT INTO )|pg_catalog\.setval\(' "$DUMP"; then
  echo "refusing: $DUMP contains data rows or sequence values. Use pg_dump --schema-only." >&2; exit 2
fi
if grep -qiE 'postgres(ql)?://' "$DUMP"; then
  echo "refusing: $DUMP contains a connection string. Do not commit or share it." >&2; exit 2
fi

command -v docker >/dev/null || { echo "Docker is required" >&2; exit 2; }
C="synfra-db-drift-$$"
WORK="$(mktemp -d)"
cleanup() { scratch_stop "$C"; rm -rf "$WORK"; }
trap cleanup EXIT

echo "check:db-drift: $(basename "$DUMP") vs supabase/schema/baseline.sql + migrations${WITH:+ (incl. proposed)}"
for f in $(scratch_migrations "$WITH"); do echo "  + ${f#$REPO/}"; done
scratch_start "$C"
scratch_expected "$C" repo "$WITH"
scratch_from_dump "$C" prod "$DUMP"

for db in prod repo; do
  scratch_dump "$C" "$db" > "$WORK/$db.sql"
  scratch_q "$C" "$db" < "$REPO/scripts/db/schema-catalog.sql" > "$WORK/$db.tsv"
done

status=0
node "$REPO/scripts/db/catalog-diff.mjs" "$WORK/prod.tsv" "$WORK/repo.tsv" || status=1
if ! cmp -s "$WORK/prod.sql" "$WORK/repo.sql"; then
  status=1
  echo
  echo "pg_dump text differs (--- production dump, +++ baseline + migrations):"
  # CR bytes made visible as "<CR>": some diff builds (Windows/MSYS) ignore
  # them, which would hide a line-ending-only difference in the display.
  for x in prod repo; do
    node -e 'const f=require("fs");f.writeFileSync(process.argv[2],f.readFileSync(process.argv[1],"utf8").replace(/\r/g,"<CR>"))' "$WORK/$x.sql" "$WORK/$x.vis"
  done
  diff -u --label production --label repo "$WORK/prod.vis" "$WORK/repo.vis" | head -400 || true
fi
if [[ $status -eq 0 ]]; then
  echo "check:db-drift: PASS - production matches baseline + applied migrations ($(wc -l < "$WORK/repo.sql") lines of schema, byte-identical)"
else
  echo
  echo "check:db-drift: FAIL - production and the repo differ (see above)."
  echo "Fix by adding a reviewed migration in supabase/migrations/ (or, if production was changed by hand, record it and decide which side is right)."
fi
exit $status
