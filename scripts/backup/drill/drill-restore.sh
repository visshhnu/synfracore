#!/usr/bin/env bash
# SynfraCore E1 restore drill — restore a kit and run offline mode with the
# network DISABLED, then check pages. Drill tool only.
#
#   bash scripts/backup/drill/drill-restore.sh <kit.tar.gpg> <passphrase-file> <into-dir> [restore.sh]
#
# "Network disabled" = everything below runs inside `unshare -rn`: a new
# network namespace with only loopback (no DNS, no internet). The docker
# CLI still reaches the daemon over its Unix socket. Exactly two local ports
# are carried across with netns-bridge.mjs: the database gateway
# (127.0.0.1:54321, so the build and the app can reach the restored DB) and
# the app itself (exposed outside as 127.0.0.1:3100 for a browser check).
# A real owner drill just unplugs the network instead.

set -Eeuo pipefail
KIT="${1:?kit}"; PASS="${2:?passphrase file}"; INTO="${3:?into dir}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RESTORE="${4:-$HERE/../restore.sh}"
BRIDGE="$HERE/netns-bridge.mjs"
SOCK_DIR="$(mktemp -d)"
NODE_BIN="$(command -v node)"   # drill harness only (the restore itself uses the kit's Node)

"$NODE_BIN" "$BRIDGE" unix-to-tcp "$SOCK_DIR/gw.sock" 54321 & OUT1=$!
"$NODE_BIN" "$BRIDGE" tcp-to-unix 3100 "$SOCK_DIR/app.sock" & OUT2=$!
trap 'kill $OUT1 $OUT2 2>/dev/null || true; rm -rf "$SOCK_DIR"' EXIT
sleep 1

unshare -rn env NODE_BIN="$NODE_BIN" BRIDGE="$BRIDGE" SOCK_DIR="$SOCK_DIR" KIT="$KIT" PASS="$PASS" INTO="$INTO" RESTORE="$RESTORE" bash -Eeuo pipefail -c '
  ip link set lo up
  echo "netns: interfaces: $(ip -br link | awk "{print \$1}" | tr "\n" " ")"
  if curl -sS -m 5 -o /dev/null https://registry.npmjs.org/ 2>/dev/null; then echo "netns: INTERNET REACHABLE — drill invalid"; exit 1; fi
  echo "netns: internet unreachable (curl to registry.npmjs.org fails) — good"
  "$NODE_BIN" "$BRIDGE" tcp-to-unix 54321 "$SOCK_DIR/gw.sock" & B1=$!
  "$NODE_BIN" "$BRIDGE" unix-to-tcp "$SOCK_DIR/app.sock" 3000 & B2=$!
  trap "kill \$B1 \$B2 2>/dev/null || true" EXIT
  sleep 1
  T=$(date +%s)
  bash "$RESTORE" --kit "$KIT" --into "$INTO" --passphrase-file "$PASS" \
    --owner-id user_drill_owner --owner-email owner@drill.test --owner-name "Drill Owner"
  echo "drill: restore total $(( $(date +%s) - T ))s"

  cd "$INTO/synfracore"
  export PATH="$INTO/node/bin:$PATH"
  T=$(date +%s)
  npm run start:offline > "$INTO/start-offline.log" 2>&1 & APP=$!
  for i in $(seq 1 120); do curl -s -o /dev/null http://127.0.0.1:3000/ && break; sleep 0.5; done
  echo "drill: app answered after $(( $(date +%s) - T ))s"
  chk() { code=$(curl -s -o "$INTO/page.html" -w "%{http_code}" "http://127.0.0.1:3000$1"); hit=$(grep -c -- "$2" "$INTO/page.html" || true); echo "drill: $1 → $code, \"$2\" found: $([ "$hit" -gt 0 ] && echo yes || echo NO)"; }
  chk / "SynfraCore"
  chk /academies/devops/docker/overview "Docker"
  chk /emr-practice "EMR"
  chk /practice/argo-capa-practice "Argo"
  chk /dashboard "Drill Owner"
  chk /sign-in "Offline mode"
  curl -s -X POST -H "content-type: application/json" -d "{\"messages\":[{\"role\":\"user\",\"content\":\"hi\"}]}" http://127.0.0.1:3000/api/ai > "$INTO/ai.json"; echo "drill: /api/ai → $(cat "$INTO/ai.json")"
  curl -s "http://127.0.0.1:3000/api/blog?slug=kubernetes-for-beginners" > "$INTO/blog.json"; echo "drill: /api/blog (KV from kv_store) → $(cat "$INTO/blog.json")"
  if [ -n "${DRILL_HOLD:-}" ]; then echo "drill: holding for browser check (outside: http://127.0.0.1:3100)"; sleep "$DRILL_HOLD"; fi
  kill $APP 2>/dev/null || true
  wait $APP 2>/dev/null || true
'
