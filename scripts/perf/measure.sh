#!/usr/bin/env bash
# SynfraCore — read-only page-speed measurement (PERF1, 2026-12-16).
#
#   bash scripts/perf/measure.sh                 # default 5 URLs, 3 runs each
#   bash scripts/perf/measure.sh /blog /pyqs     # your own paths
#   RUNS=5 BASE=https://synfracore.com bash scripts/perf/measure.sh
#
# Only plain GET requests to public pages, the same as any visitor; no
# cookies, no credentials, nothing written anywhere but stdout.
# Run it from WSL or Git Bash (needs curl). What it prints, per run:
#   1. Which Cloudflare data centre (colo) serves this site vs cloudflare.com
#      from your connection: /cdn-cgi/trace never runs the Worker, so it is
#      the network/edge floor.
#   2. Cold timings per URL (new connection each time, like a first visit):
#      DNS, TCP connect, TLS, first byte, total, bytes on the wire,
#      compressed the way a browser asks (Accept-Encoding: br, gzip).
#   3. The cache headers that matter: x-opennext-cache (HIT = served from
#      the prerendered cache, no React render), cache-control, cf-ray colo.
#   4. Warm timings: all URLs again on ONE reused connection, so TLS and
#      TCP are out of the number. Page first-byte minus trace first-byte on
#      the warm connection ~= the Worker's own wall time.
# Reading it: docs/perf/slow-pages-2026-12.md and docs/OPERATIONAL-GUIDE.md
# ("Measuring page speed").
set -uo pipefail
BASE="${BASE:-https://synfracore.com}"
RUNS="${RUNS:-3}"
if [[ $# -gt 0 ]]; then PATHS=("$@"); else
  PATHS=(/ /academies /roadmaps/cybersecurity-ethical-hacking /practice /privacy)
fi
UA="synfracore-measure/1 (+read-only)"
ENC="Accept-Encoding: br, gzip"
FMT='dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer} total=%{time_total} bytes=%{size_download} http=%{http_code} v=%{http_version}'

colo() { curl -sS -m 20 -A "$UA" "$1/cdn-cgi/trace" 2>/dev/null | sed -n 's/^colo=//p'; }

echo "measure: $BASE, ${#PATHS[@]} URLs x $RUNS runs, $(date -u +%FT%TZ)"
echo "colo: this site=$(colo "$BASE")  cloudflare.com=$(colo https://www.cloudflare.com)  (different = this site is served from farther away)"
for r in $(seq 1 "$RUNS"); do
  echo
  echo "== run $r: cold (new connection per request)"
  printf '%-44s ' "/cdn-cgi/trace (edge only)"
  curl -sS -m 60 -A "$UA" -o /dev/null -w "$FMT\n" "$BASE/cdn-cgi/trace" || echo "curl failed"
  for p in "${PATHS[@]}"; do
    printf '%-44s ' "$p"
    hdr="$(curl -sS -m 60 -A "$UA" -H "$ENC" -o /dev/null -D - -w "##WT##$FMT" "$BASE$p" 2>&1)" \
      || { echo "FAILED (curl exit $?): $(printf '%s\n' "$hdr" | grep -m1 '^curl:' || echo 'no error text')"; continue; }
    echo "${hdr##*##WT##}"
    printf '%-44s   %s\n' "" "$(printf '%s\n' "${hdr%##WT##*}" | tr -d '\r' \
      | grep -iE '^(x-opennext-cache|cache-control|cf-cache-status|cf-ray|content-encoding):' \
      | sed -E 's/^([^:]+): */\1=/' | tr '\n' ' ')"
  done
  echo "== run $r: warm (one reused connection; first line pays the handshake)"
  args=(-o /dev/null "$BASE/cdn-cgi/trace")
  for p in "${PATHS[@]}"; do args+=(-o /dev/null "$BASE$p"); done
  args+=(-o /dev/null "$BASE/cdn-cgi/trace")
  curl -sS -m 120 -A "$UA" -H "$ENC" -w "%{url_effective} | $FMT\n" "${args[@]}" 2>&1 \
    | sed "s#^$BASE##" | awk -F' [|] ' '{printf "%-44s %s\n", $1, $2}'
done
