#!/usr/bin/env bash
# SynfraCore E1 restore drill — build a FAKE "production" to back up:
#   * a Postgres 17 container on its own docker network, made Supabase-like
#     (scripts/backup/sql/supabase-compat.sql), with the repo's schema files
#     applied and FAKE sample rows (seed-sample.sql);
#   * a local Miniflare KV store with a few sample BLOG_KV keys.
# Nothing here touches the real Supabase project or the real KV namespace.
#
#   bash scripts/backup/drill/drill-source.sh <drill-dir>
# Prints the two env lines the backup needs (URL contains only a throwaway
# local password generated here).

set -Eeuo pipefail
DRILL="${1:?usage: drill-source.sh <drill-dir>}"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
mkdir -p "$DRILL"
NET=e1-drill-src
DB=e1-drill-src-db
PW="$(head -c 18 /dev/urandom | od -An -tx1 | tr -d ' \n')"

docker network inspect "$NET" >/dev/null 2>&1 || docker network create "$NET" >/dev/null
docker rm -f "$DB" >/dev/null 2>&1 || true
docker run -d --name "$DB" --network "$NET" -e POSTGRES_PASSWORD="$PW" postgres:17-alpine >/dev/null
for i in $(seq 1 60); do docker exec "$DB" pg_isready -U postgres >/dev/null 2>&1 && break; sleep 1; done
sleep 2
q() { docker exec -i "$DB" psql -X -q -U postgres -d postgres "$@"; }

q -v ON_ERROR_STOP=1 < "$REPO/scripts/backup/sql/supabase-compat.sql"
# The repo's schema history, oldest first. Errors are tolerated (later files
# re-declare earlier objects); the seed below is the real check.
for f in docs/synfracore-schema.sql docs/learner-platform-schema.sql docs/question-bank-schema.sql \
         docs/pyq-bank-schema.sql docs/social-integrations-schema.sql docs/error-logs-schema.sql \
         docs/slug-aliases-schema.sql docs/government-schemes-schema.sql docs/add-numeric-answer-type.sql \
         docs/add-paper-time-limit.sql docs/add-question-subject-marking.sql docs/rls-policies.sql \
         docs/grants-fix.sql docs/relink-user-id-fix.sql supabase/sql/2026-12-g0-progress.sql; do
  [[ -f "$REPO/$f" ]] && q < "$REPO/$f" > /dev/null 2>> "$DRILL/source-schema-errors.log" || true
done
q -v ON_ERROR_STOP=1 < "$REPO/scripts/backup/drill/seed-sample.sql"
echo "source db: $(q -At -c "select count(*) from information_schema.tables where table_schema='public'") tables, $(q -At -c 'select count(*) from users') users, $(q -At -c 'select count(*) from lesson_progress') lesson_progress rows"

# Sample KV in a local Miniflare store.
KVDIR="$DRILL/kv-state"
NS=57d60b769fbe4ae6be430d9dc4975f00
cd "$REPO"
put() { npx --no-install wrangler kv key put "$1" "$2" --namespace-id "$NS" --local --persist-to "$KVDIR" >/dev/null 2>&1; }
put "likes:devops-salary-india-2026" "12"
put "likes:kubernetes-for-beginners" "5"
put "comments:kubernetes-for-beginners" '[{"name":"Sample","text":"Fake drill comment","date":"2026-12-14"}]'
put "ratelimit:blog:203.0.113.9" "2"
echo "source kv: 4 sample keys in $KVDIR"

echo "export SUPABASE_DB_URL='postgresql://postgres:$PW@$DB:5432/postgres?sslmode=disable'" > "$DRILL/source.env"
echo "export BACKUP_DOCKER_NETWORK=$NET" >> "$DRILL/source.env"
chmod 600 "$DRILL/source.env"
echo "source env written to $DRILL/source.env (throwaway local password)"
