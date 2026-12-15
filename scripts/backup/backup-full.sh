#!/usr/bin/env bash
# SynfraCore E1 — full backup kit, run by the OWNER in WSL (never by CI).
#
#   export SUPABASE_DB_URL='postgresql://...'   # Session pooler string, from the password manager
#   npm run backup:full -- --out ~/synfracore-backups/$(date +%F) --clerk-csv "/mnt/c/Users/<windows-user>/Downloads/<clerk-export>.csv"
#
# Produces, in --out:
#   synfracore-kit-YYYY-MM-DD.tar.gpg   (or .tar.age) the encrypted kit
#   synfracore-kit-YYYY-MM-DD.tar.gpg.sha256
#   backup-log.txt                      step timings and sizes (no secrets, no data)
# The plain kit folder is deleted after the encrypted file is verified.
#
# Kit contents (inside the encrypted file):
#   code/    synfracore.bundle (every branch and tag), git-log.txt, refs.txt, main-hash.txt
#   deps/    node-vX-linux-x64.tar.xz + SHASUMS256.txt, npm-cache/ (npm ci --offline works), versions.json,
#            google-fonts/ (next/font/google CSS + woff2, for an offline build)
#   db/      schema.sql, data.sql, public.dump (custom format), policies-and-grants.sql,
#            row-counts.json, server-version.txt
#   kv/      blog-kv.json (every BLOG_KV key and value)
#   clerk/   users.csv (dashboard export — contains password digests; only ever inside this kit)
#   config/  wrangler.jsonc, open-next.config.ts, next.config.ts, custom-worker.ts, package files,
#            cloudflare-cron.txt, env-names.txt, secrets.template.env (names only)
#   images/  docker-images.tar.gz (postgres, postgrest, nginx — for a restore with no internet)
#   manifest.json, SHA256SUMS
#
# Secrets: the database URL is read from an environment variable and passed
# to pg_dump through a 0600 env file that is deleted on exit — never on a
# command line, never printed, never in the kit. See docs/DISASTER-RECOVERY.md.

set -Eeuo pipefail
umask 077

usage() {
  cat <<'EOF'
usage: backup-full.sh --out DIR [options]
  --out DIR              where to write the kit (must be OUTSIDE the repo; created if missing, must be empty)
  --clerk-csv FILE       Clerk dashboard user export (Settings → User exports)
  --no-clerk             continue without a Clerk export (recorded as missing in the manifest)
  --db-url-var NAME      env var holding the Postgres URL (default SUPABASE_DB_URL)
  --skip-db              no database dump (recorded in the manifest)
  --kv-local DIR         read KV from a local Miniflare store (drill) instead of the real namespace
  --skip-kv              no KV export (recorded in the manifest)
  --skip-node            do not download the Node.js tarball or the Google fonts
  --skip-npm             do not fill the npm cache
  --skip-images          do not save the Docker images
  --passphrase-file F    encrypt non-interactively (gpg); default: gpg/age asks for the passphrase
env:
  BACKUP_DOCKER_NETWORK  docker network for the pg_dump container (drill only)
EOF
}

die() { echo "backup: ERROR: $*" >&2; exit 1; }
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$SCRIPT_DIR/../.." && pwd)"

OUT="" CLERK_CSV="" NO_CLERK=0 DB_URL_VAR="SUPABASE_DB_URL" SKIP_DB=0 KV_LOCAL="" SKIP_KV=0
SKIP_NODE=0 SKIP_NPM=0 SKIP_IMAGES=0 PASSFILE=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --out) OUT="$2"; shift 2 ;;
    --clerk-csv) CLERK_CSV="$2"; shift 2 ;;
    --no-clerk) NO_CLERK=1; shift ;;
    --db-url-var) DB_URL_VAR="$2"; shift 2 ;;
    --skip-db) SKIP_DB=1; shift ;;
    --kv-local) KV_LOCAL="$2"; shift 2 ;;
    --skip-kv) SKIP_KV=1; shift ;;
    --skip-node) SKIP_NODE=1; shift ;;
    --skip-npm) SKIP_NPM=1; shift ;;
    --skip-images) SKIP_IMAGES=1; shift ;;
    --passphrase-file) PASSFILE="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) usage; die "unknown option: $1" ;;
  esac
done
[[ -n "$OUT" ]] || { usage; die "--out is required"; }
[[ -n "$CLERK_CSV" || $NO_CLERK -eq 1 ]] || die "give --clerk-csv FILE (Clerk dashboard export) or --no-clerk"
[[ -z "$CLERK_CSV" || -f "$CLERK_CSV" ]] || die "Clerk CSV not found: $CLERK_CSV"
[[ -z "$PASSFILE" || -f "$PASSFILE" ]] || die "passphrase file not found"

for tool in git node npm tar sha256sum gzip; do command -v "$tool" >/dev/null || die "$tool is not installed"; done
if [[ $SKIP_DB -eq 0 || $SKIP_IMAGES -eq 0 ]]; then command -v docker >/dev/null || die "docker is required (database dump and images); see DISASTER-RECOVERY.md"; fi
[[ $SKIP_NODE -eq 1 ]] || command -v curl >/dev/null || die "curl is required to download Node.js"

mkdir -p "$OUT"
OUT_ABS="$(cd "$OUT" && pwd)"
case "$OUT_ABS/" in "$REPO/"*) die "--out must be outside the repository ($REPO) — backups never go in the repo" ;; esac
[[ -z "$(ls -A "$OUT_ABS")" ]] || die "$OUT_ABS is not empty — use a new dated folder"

DATE="$(date -u +%F)"
KIT="$OUT_ABS/kit"
LOG="$OUT_ABS/backup-log.txt"
mkdir -p "$KIT"/{code,deps,db,kv,clerk,config,images}
TMPD="$(mktemp -d)"
cleanup() { rm -rf "$TMPD"; }
trap cleanup EXIT

PG_IMAGE="postgres:17-alpine"
STACK_IMAGES=("postgres:17-alpine" "postgrest/postgrest:v13.0.7" "nginx:1.29-alpine")
declare -A META
T0=$(date +%s)
log() { printf '[%s] %s\n' "$(date +%H:%M:%S)" "$*" | tee -a "$LOG"; }
step() { STEP_NAME="$1"; STEP_T=$(date +%s); log "== $1"; }
done_step() { local s=$(( $(date +%s) - STEP_T )); log "   done: $STEP_NAME (${s}s)"; }

log "SynfraCore backup $DATE → $OUT_ABS"

# ---------- 0. read-only database pre-check (before anything is written) ----------
# Prints the server's SELECT version() and stops early if this kit's pg_dump
# (PostgreSQL 17, from $PG_IMAGE) cannot produce a dump the restore stack
# (also PostgreSQL 17) is drilled on. Runs inside BEGIN READ ONLY — it cannot
# change anything on the server.
#   PG_MIN_MAJOR 15: oldest major the restore drill and supabase-compat.sql
#                    are maintained for (Supabase projects run 15 or 17).
#   PG_MAX_MAJOR 17: pg_dump cannot dump a server newer than itself.
PG_MIN_MAJOR=15
PG_MAX_MAJOR=17
NET=()
[[ -n "${BACKUP_DOCKER_NETWORK:-}" ]] && NET=(--network "$BACKUP_DOCKER_NETWORK")
if [[ $SKIP_DB -eq 0 ]]; then
  step "pre-check: server PostgreSQL version (read-only)"
  node "$SCRIPT_DIR/pg-env.mjs" "$DB_URL_VAR" "$TMPD/pg.env" | tee -a "$LOG"
  PRE="$(docker run --rm "${NET[@]}" --env-file "$TMPD/pg.env" "$PG_IMAGE" \
    psql -X -q -At -v ON_ERROR_STOP=1 -c "begin transaction read only" \
      -c "select version()" -c "show server_version_num" -c "commit" 2>>"$LOG")" \
    || die "pre-check could not connect — nothing was dumped. See $LOG (check the Session pooler URL and that the DB password is current)"
  SERVER_VERSION="$(printf '%s\n' "$PRE" | sed -n 1p)"
  SERVER_NUM="$(printf '%s\n' "$PRE" | sed -n 2p)"
  [[ "$SERVER_NUM" =~ ^[0-9]+$ ]] || die "pre-check: could not read server_version_num — nothing was dumped"
  SERVER_MAJOR=$(( SERVER_NUM / 10000 ))
  log "   server: $SERVER_VERSION"
  if (( SERVER_MAJOR > PG_MAX_MAJOR )); then
    die "UNSUPPORTED: the server is PostgreSQL $SERVER_MAJOR, newer than this kit's pg_dump ($PG_MAX_MAJOR). Nothing was dumped. Update PG_IMAGE/STACK_IMAGES and PG_MAX_MAJOR in scripts/backup/backup-full.sh to postgres:$SERVER_MAJOR, re-run the restore drill (DISASTER-RECOVERY.md Part 4), then back up."
  fi
  if (( SERVER_MAJOR < PG_MIN_MAJOR )); then
    die "UNSUPPORTED: the server is PostgreSQL $SERVER_MAJOR, older than $PG_MIN_MAJOR, which this kit's restore is drilled on. Nothing was dumped. Run the restore drill against a $SERVER_MAJOR dump first, then lower PG_MIN_MAJOR."
  fi
  log "   supported (PostgreSQL $PG_MIN_MAJOR–$PG_MAX_MAJOR)"
  done_step
fi

# ---------- 1. code ----------
step "code: git bundle of every branch and tag"
cd "$REPO"
[[ -z "$(git status --porcelain)" ]] || log "   WARNING: uncommitted changes are NOT in the bundle (only commits are)"
git bundle create "$KIT/code/synfracore.bundle" --all 2>>"$LOG"
git bundle verify "$KIT/code/synfracore.bundle" >/dev/null 2>&1 || die "git bundle verify failed"
MAIN_HASH="$(git rev-parse main)"
echo "$MAIN_HASH" > "$KIT/code/main-hash.txt"
git log --oneline -n 300 main > "$KIT/code/git-log.txt"
git for-each-ref --format='%(objectname) %(refname)' > "$KIT/code/refs.txt"
META[branches]=$(git for-each-ref refs/heads refs/remotes --format=x | wc -l)
META[tags]=$(git tag | wc -l)
log "   main $MAIN_HASH, $(wc -l < "$KIT/code/refs.txt") refs, bundle $(du -h "$KIT/code/synfracore.bundle" | cut -f1)"
done_step

# ---------- 2. Node + npm ----------
NODE_VER="$(node -v)"; NPM_VER="$(npm -v)"
printf '{"node":"%s","npm":"%s","platform":"linux-x64"}\n' "$NODE_VER" "$NPM_VER" > "$KIT/deps/versions.json"
if [[ $SKIP_NODE -eq 0 ]]; then
  step "node: official Linux x64 tarball $NODE_VER + SHA-256 check"
  TARBALL="node-$NODE_VER-linux-x64.tar.xz"
  curl -fsSL "https://nodejs.org/dist/$NODE_VER/SHASUMS256.txt" -o "$KIT/deps/SHASUMS256.txt"
  curl -fsSL "https://nodejs.org/dist/$NODE_VER/$TARBALL" -o "$KIT/deps/$TARBALL"
  (cd "$KIT/deps" && grep " $TARBALL\$" SHASUMS256.txt | sha256sum -c --quiet -) || die "Node tarball SHA-256 does not match nodejs.org's SHASUMS256.txt"
  log "   $TARBALL verified against SHASUMS256.txt"
  done_step
fi
if [[ $SKIP_NODE -eq 0 ]]; then
  step "fonts: Google Fonts used by next/font/google (an offline build cannot download them)"
  node "$SCRIPT_DIR/fonts-fetch.mjs" "$KIT/deps/google-fonts" | tee -a "$LOG" || die "font download failed"
  done_step
fi
if [[ $SKIP_NPM -eq 0 ]]; then
  step "npm: fill an offline cache from package-lock.json, then prove npm ci --offline works"
  git clone -q -b main "$KIT/code/synfracore.bundle" "$TMPD/src"
  (cd "$TMPD/src" && npm ci --cache "$KIT/deps/npm-cache" --ignore-scripts --no-audit --no-fund --loglevel=error >>"$LOG" 2>&1) || die "npm ci (cache fill) failed — see $LOG"
  rm -rf "$TMPD/src/node_modules"
  (cd "$TMPD/src" && npm ci --offline --cache "$KIT/deps/npm-cache" --ignore-scripts --no-audit --no-fund --loglevel=error >>"$LOG" 2>&1) \
    || die "npm ci --offline from the cache failed — the cache is incomplete"
  rm -rf "$TMPD/src"
  log "   npm cache $(du -sh "$KIT/deps/npm-cache" | cut -f1); offline reinstall OK"
  done_step
fi

# ---------- 3. database ----------
DB_STATUS="skipped"
if [[ $SKIP_DB -eq 0 ]]; then
  step "database: pg_dump of schema public via $PG_IMAGE (URL from \$$DB_URL_VAR, never printed)"
  docker run --rm "${NET[@]}" --env-file "$TMPD/pg.env" --user "$(id -u):$(id -g)" \
    -v "$KIT/db:/out" -v "$SCRIPT_DIR/sql:/sql:ro" "$PG_IMAGE" sh -euc '
      v=$(psql -X -At -c "show server_version_num")
      [ "$v" -lt 180000 ] || { echo "server is PostgreSQL $v — newer than this pg_dump (17); use a newer image" >&2; exit 3; }
      psql -X -At -c "select version()" > /out/server-version.txt
      pg_dump -n public --schema-only --no-owner --no-publications --no-subscriptions -f /out/schema.sql
      pg_dump -n public --data-only --no-owner -f /out/data.sql
      pg_dump -n public -Fc --no-owner --no-publications --no-subscriptions -f /out/public.dump
      psql -X -At -v ON_ERROR_STOP=1 -f /sql/export-policies.sql -o /out/policies-and-grants.sql
      psql -X -At -v ON_ERROR_STOP=1 -f /sql/row-counts.sql -o /out/row-counts.json
    ' 2>>"$LOG" || die "pg_dump failed — see $LOG (check the Session pooler URL and that the DB password is current)"
  rm -f "$TMPD/pg.env"
  DB_STATUS="ok"
  log "   $(node -e 'const c=require(process.argv[1]);const n=Object.values(c).reduce((a,b)=>a+Number(b),0);console.log(Object.keys(c).length+" tables, "+n+" rows")' "$KIT/db/row-counts.json"); dump $(du -h "$KIT/db/public.dump" | cut -f1)"
  done_step
fi

# ---------- 4. KV ----------
KV_STATUS="skipped"
if [[ $SKIP_KV -eq 0 ]]; then
  step "kv: every BLOG_KV key and value"
  if [[ -n "$KV_LOCAL" ]]; then
    (cd "$REPO" && node "$SCRIPT_DIR/kv-export.mjs" "$KIT/kv/blog-kv.json" --local --persist-to "$KV_LOCAL") | tee -a "$LOG"
  else
    (cd "$REPO" && node "$SCRIPT_DIR/kv-export.mjs" "$KIT/kv/blog-kv.json") | tee -a "$LOG" \
      || die "KV export failed — run 'npx wrangler login' first, or pass --skip-kv"
  fi
  KV_STATUS="ok"
  done_step
fi

# ---------- 5. Clerk ----------
step "clerk: user export (CSV)"
CLERK_ROWS="null"
if [[ -n "$CLERK_CSV" ]]; then
  cp "$CLERK_CSV" "$KIT/clerk/users.csv"
  CLERK_ROWS="$(node "$SCRIPT_DIR/csv-count.mjs" "$KIT/clerk/users.csv")"
  log "   $CLERK_ROWS users in the Clerk export (file contains password digests — it stays inside the encrypted kit)"
  log "   reminder: delete the downloaded CSV from Downloads after this backup"
else
  log "   WARNING: no Clerk export in this kit (--no-clerk)"
fi
done_step

# ---------- 6. config ----------
step "config: Cloudflare/Next config, cron, env NAMES"
for f in wrangler.jsonc open-next.config.ts next.config.ts custom-worker.ts package.json package-lock.json .env.example proxy.ts; do
  [[ -f "$REPO/$f" ]] && cp "$REPO/$f" "$KIT/config/"
done
grep -o '"crons": *\[[^]]*\]' "$REPO/wrangler.jsonc" > "$KIT/config/cloudflare-cron.txt" || true
node --input-type=module -e '
  import { readFileSync, writeFileSync } from "node:fs";
  import { envNamesFrom, secretsTemplate } from "'"$SCRIPT_DIR"'/lib.mjs";
  const names = envNamesFrom(readFileSync(process.argv[1], "utf8"));
  // Names used only off Cloudflare / by the backup itself (E1).
  for (const n of ["SUPABASE_DB_URL", "CRON_SECRET", "KV_BACKEND", "AI_BACKEND", "AI_OPENAI_BASE_URL", "AI_OPENAI_MODEL", "AI_OPENAI_API_KEY", "SUPABASE_INTERNAL_URL", "BACKUP_PASSPHRASE"])
    if (!names.includes(n)) names.push(n);
  writeFileSync(process.argv[2], names.join("\n") + "\n");
  writeFileSync(process.argv[3], secretsTemplate(names));
' "$REPO/.env.example" "$KIT/config/env-names.txt" "$KIT/config/secrets.template.env"
log "   $(wc -l < "$KIT/config/env-names.txt") variable names recorded (no values)"
done_step

# ---------- 7. docker images ----------
if [[ $SKIP_IMAGES -eq 0 ]]; then
  step "images: save the database-stack images for a restore without internet"
  for img in "${STACK_IMAGES[@]}"; do docker image inspect "$img" >/dev/null 2>&1 || docker pull -q "$img" >>"$LOG"; done
  docker save "${STACK_IMAGES[@]}" | gzip -1 > "$KIT/images/docker-images.tar.gz"
  log "   $(du -h "$KIT/images/docker-images.tar.gz" | cut -f1) for ${STACK_IMAGES[*]}"
  done_step
fi

# ---------- 8. manifest ----------
step "manifest: SHA-256 of every file, counts, versions"
node --input-type=module -e '
  import { readFileSync, writeFileSync, existsSync } from "node:fs";
  const [kit, out, date, main, dbStatus, kvStatus, clerkRows, branches, tags] = process.argv.slice(1);
  const j = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null);
  const kv = j(`${kit}/kv/blog-kv.json`);
  const versions = j(`${kit}/deps/versions.json`);
  writeFileSync(out, JSON.stringify({
    kind: "synfracore-backup-kit",
    date, createdAt: new Date().toISOString(),
    mainHash: main, refs: { branches: Number(branches), tags: Number(tags) },
    node: versions.node, npm: versions.npm,
    database: dbStatus, tableRowCounts: j(`${kit}/db/row-counts.json`) ?? {},
    kv: kvStatus, kvKeyCount: kv ? kv.keyCount : null,
    clerkCsvRows: clerkRows === "null" ? null : Number(clerkRows),
  }));
' "$KIT" "$TMPD/meta.json" "$DATE" "$MAIN_HASH" "$DB_STATUS" "$KV_STATUS" "$CLERK_ROWS" "${META[branches]}" "${META[tags]}"
node "$SCRIPT_DIR/manifest.mjs" create "$KIT" "$TMPD/meta.json" | tee -a "$LOG"
node "$SCRIPT_DIR/manifest.mjs" verify "$KIT" | tee -a "$LOG"
done_step

# ---------- 9. encrypt ----------
FILE_COUNT=$(find "$KIT" -type f | wc -l)
if [[ -z "$PASSFILE" ]] && command -v age >/dev/null; then
  step "encrypt: age (passphrase prompt)"
  ENC="$OUT_ABS/synfracore-kit-$DATE.tar.age"
  tar -C "$OUT_ABS" -cf - kit | age -p -o "$ENC"
  log "   verify: enter the passphrase again"
  N=$(age -d "$ENC" | tar -tf - | grep -vc '/$' || true)
else
  command -v gpg >/dev/null || die "neither age nor gpg is installed (sudo apt install gnupg)"
  step "encrypt: gpg --symmetric AES-256"
  ENC="$OUT_ABS/synfracore-kit-$DATE.tar.gpg"
  GPG=(gpg --quiet --no-symkey-cache --cipher-algo AES256 --s2k-mode 3 --s2k-digest-algo SHA512 --s2k-count 65011712)
  if [[ -n "$PASSFILE" ]]; then GPG+=(--batch --pinentry-mode loopback --passphrase-file "$PASSFILE"); fi
  tar -C "$OUT_ABS" -cf - kit | "${GPG[@]}" --symmetric -o "$ENC"
  [[ -n "$PASSFILE" ]] || log "   verify: enter the passphrase again"
  N=$("${GPG[@]}" --decrypt "$ENC" | tar -tf - | grep -vc '/$' || true)
fi
[[ "$N" -eq "$FILE_COUNT" ]] || die "encrypted kit check failed: $N files readable, $FILE_COUNT expected — plain kit kept at $KIT"
(cd "$OUT_ABS" && sha256sum "$(basename "$ENC")" > "$(basename "$ENC").sha256")
rm -rf "$KIT"
log "   $(basename "$ENC") $(du -h "$ENC" | cut -f1), $N files, decrypt check OK; plain folder deleted"
done_step

log "DONE in $(( $(date +%s) - T0 ))s. Next: copy $(basename "$ENC") and its .sha256 to the external drive and the cloud copy (DISASTER-RECOVERY.md)."
