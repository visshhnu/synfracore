#!/usr/bin/env bash
# SynfraCore E1 — restore a backup kit onto a Linux/WSL machine.
# docs/DISASTER-RECOVERY.md walks through these same steps by hand; this
# script runs them in order and stops at the first failure.
#
#   bash restore.sh --kit synfracore-kit-YYYY-MM-DD.tar.gpg --into ~/synfracore-restore [--owner-id user_...]
#
# The script is also inside the kit's code bundle, but a fresh machine has
# no repo yet: copy it out of any checkout, or follow the runbook by hand
# for steps 1–3 (decrypt, Node, code) and run it from the restored repo.
#
# Steps (each can be skipped, see --help):
#   1 decrypt the kit             (gpg or age; asks for the passphrase)
#   2 check every file's SHA-256  (sha256sum -c, before anything is used)
#   3 install Node from the kit   (no system Node needed)
#   4 restore the code            (git clone from the bundle, branch main)
#   5 npm ci --offline            (from the kit's npm cache — no network)
#   6 local keys                  (.env.offline, fresh random values)
#   7 database                    (docker images from the kit, Postgres + PostgREST, pg_restore,
#                                  row counts compared with manifest.json)
#   8 KV                          (BLOG_KV export → kv_store table)
#   9 build offline               (npm run build:offline)

set -Eeuo pipefail
umask 077
die() { echo "restore: ERROR: $*" >&2; exit 1; }
log() { printf '[%s] %s\n' "$(date +%H:%M:%S)" "$*"; }

KIT_FILE="" INTO="" PASSFILE="" OWNER_ID="offline-owner" OWNER_EMAIL="owner@localhost" OWNER_NAME="Local Owner"
SKIP_DB=0 SKIP_BUILD=0 PROJECT="synfracore-restore"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --kit) KIT_FILE="$2"; shift 2 ;;
    --into) INTO="$2"; shift 2 ;;
    --passphrase-file) PASSFILE="$2"; shift 2 ;;
    --owner-id) OWNER_ID="$2"; shift 2 ;;
    --owner-email) OWNER_EMAIL="$2"; shift 2 ;;
    --owner-name) OWNER_NAME="$2"; shift 2 ;;
    --skip-db) SKIP_DB=1; shift ;;
    --skip-build) SKIP_BUILD=1; shift ;;
    --project) PROJECT="$2"; shift 2 ;;
    -h|--help) sed -n 2,25p "$0"; echo "options: --kit F --into DIR [--passphrase-file F] [--owner-id ID --owner-email E --owner-name N] [--skip-db] [--skip-build] [--project NAME]"; exit 0 ;;
    *) die "unknown option: $1" ;;
  esac
done
[[ -f "$KIT_FILE" ]] || die "--kit FILE is required"
[[ -n "$INTO" ]] || die "--into DIR is required"
mkdir -p "$INTO"; INTO="$(cd "$INTO" && pwd)"
[[ ! -e "$INTO/kit" && ! -e "$INTO/synfracore" ]] || die "$INTO already has a kit/ or synfracore/ — use an empty folder"
T0=$(date +%s); STEP_T=$T0
step() { log "== $1"; STEP_T=$(date +%s); }
done_step() { log "   ok ($(( $(date +%s) - STEP_T ))s)"; }

# 1. decrypt
step "1/9 decrypt $(basename "$KIT_FILE")"
if [[ -f "$KIT_FILE.sha256" ]]; then (cd "$(dirname "$KIT_FILE")" && sha256sum -c --quiet "$(basename "$KIT_FILE").sha256") || die "encrypted file does not match its .sha256 — corrupted copy"; fi
case "$KIT_FILE" in
  *.age) command -v age >/dev/null || die "age is not installed"; age -d "$KIT_FILE" | tar --no-same-owner -x -C "$INTO" ;;
  *.gpg)
    GPG=(gpg --quiet --no-symkey-cache)
    [[ -n "$PASSFILE" ]] && GPG+=(--batch --pinentry-mode loopback --passphrase-file "$PASSFILE")
    "${GPG[@]}" --decrypt "$KIT_FILE" | tar --no-same-owner -x -C "$INTO" ;;
  *) die "unknown kit type (expected .tar.gpg or .tar.age)" ;;
esac
KIT="$INTO/kit"
done_step

# 2. checksums
step "2/9 verify SHA-256 of every kit file"
(cd "$KIT" && sha256sum -c --quiet SHA256SUMS) || die "checksum mismatch — do not use this kit"
log "   $(wc -l < "$KIT/SHA256SUMS") files match"
done_step

# 3. Node
step "3/9 install Node.js from the kit"
TARBALL="$(ls "$KIT"/deps/node-v*-linux-x64.tar.xz 2>/dev/null | head -1)"
if [[ -n "$TARBALL" ]]; then
  mkdir -p "$INTO/node" && tar --no-same-owner -xJf "$TARBALL" -C "$INTO/node" --strip-components 1
  export PATH="$INTO/node/bin:$PATH"
fi
command -v node >/dev/null || die "no Node.js: the kit has no tarball and none is installed"
log "   node $(node -v), npm $(npm -v) (kit recorded $(grep -o '"node":"[^"]*"' "$KIT/deps/versions.json"))"
done_step

# 4. code
step "4/9 restore code from the git bundle"
# Code is public: clone it world-readable (umask 022) so the database
# container's init scripts (run as the postgres user) can read the files
# mounted from deploy/ and scripts/backup/sql/. Kit files and keys stay 0600.
(umask 022 && git clone -q -b main "$KIT/code/synfracore.bundle" "$INTO/synfracore")
cd "$INTO/synfracore"
[[ "$(git rev-parse HEAD)" == "$(cat "$KIT/code/main-hash.txt")" ]] || die "restored main does not match the kit's main hash"
node scripts/backup/manifest.mjs verify "$KIT"
log "   main $(git rev-parse --short HEAD), $(git for-each-ref refs/heads refs/remotes refs/tags --format=x | wc -l) refs"
done_step

# 5. deps
step "5/9 npm ci --offline from the kit cache"
npm ci --offline --cache "$KIT/deps/npm-cache" --ignore-scripts --no-audit --no-fund --loglevel=error
done_step

# 6. keys
step "6/9 local keys (.env.offline)"
node scripts/backup/make-local-keys.mjs .env.offline --offline --owner-id "$OWNER_ID" --owner-email "$OWNER_EMAIL" --owner-name "$OWNER_NAME"
done_step

COMPOSE=(docker compose -p "$PROJECT" --env-file .env.offline -f deploy/docker/docker-compose.yml)
psql_db() { "${COMPOSE[@]}" exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres -d synfracore "$@"; }

if [[ $SKIP_DB -eq 0 ]]; then
  command -v docker >/dev/null || die "docker is required for the database step (or pass --skip-db)"
  # 7. database
  step "7/9 database: images from the kit, Postgres + PostgREST, pg_restore, row counts"
  if [[ -f "$KIT/images/docker-images.tar.gz" ]]; then
    gunzip -c "$KIT/images/docker-images.tar.gz" | docker load -q
  fi
  RESTORE_DIR="$KIT/db" "${COMPOSE[@]}" up -d --pull never db rest gateway
  for i in $(seq 1 60); do psql_db -At -c "select 1" >/dev/null 2>&1 && break; sleep 2; done
  set +e
  "${COMPOSE[@]}" exec -T db pg_restore -U postgres -d synfracore --no-owner /restore/public.dump 2> "$INTO/pg_restore.log"
  RC=$?
  set -e
  ERRS=$(grep -c "error:" "$INTO/pg_restore.log" || true)
  log "   pg_restore exit $RC, $ERRS error line(s) (details: $INTO/pg_restore.log; an existing 'schema public' is expected)"
  psql_db -q < supabase/sql/2026-12-e1-kv-store.sql
  psql_db -At -f - < scripts/backup/sql/row-counts.sql > "$INTO/restored-counts.json"
  node scripts/backup/compare-counts.mjs "$KIT/manifest.json" "$INTO/restored-counts.json"
  psql_db -q -c "NOTIFY pgrst, 'reload schema'"
  done_step

  # 8. KV
  step "8/9 KV: BLOG_KV export → kv_store"
  if [[ -f "$KIT/kv/blog-kv.json" ]]; then
    node scripts/backup/kv-to-sql.mjs "$KIT/kv/blog-kv.json" | psql_db -q
    log "   kv_store now has $(psql_db -At -c 'select count(*) from kv_store') keys"
  else
    log "   no KV export in this kit"
  fi
  done_step
fi

# 9. build
if [[ $SKIP_BUILD -eq 0 ]]; then
  step "9/9 npm run build:offline"
  if [[ -f "$KIT/deps/google-fonts/fonts.json" ]]; then
    SYNFRA_FONT_CACHE="$KIT/deps/google-fonts" npm run build:offline
  else
    npm run build:offline
  fi
  done_step
fi

log "DONE in $(( $(date +%s) - T0 ))s. Start the site: cd $INTO/synfracore && npm run start:offline → http://127.0.0.1:3000"
