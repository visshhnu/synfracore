#!/usr/bin/env bash
# sh02: top 3 client IPs by request count. Edge case: ties must come out in a stable order.
set -euo pipefail
cat > access.log <<'DATA'
10.0.0.9 GET /a
10.0.0.2 GET /a
10.0.0.9 GET /b
10.0.0.10 GET /a
10.0.0.2 GET /c
10.0.0.10 GET /b
10.0.0.3 GET /a
DATA
# >>> answer
# Sort by count (numeric, descending), then by IP so ties do not depend on input order.
awk '{ print $1 }' access.log | sort | uniq -c | sort -k1,1nr -k2,2 | head -n 3
# <<< answer
