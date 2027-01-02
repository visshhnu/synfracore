#!/usr/bin/env bash
# sh01: count HTTP status codes in an access log. Edge case: malformed lines must not be counted.
set -euo pipefail
cat > access.log <<'DATA'
10.0.0.5 - - [02/Jan/2027:10:00:01 +0000] "GET /api/pay HTTP/1.1" 200 512
10.0.0.6 - - [02/Jan/2027:10:00:02 +0000] "GET /api/pay HTTP/1.1" 503 90
10.0.0.5 - - [02/Jan/2027:10:00:03 +0000] "POST /api/pay HTTP/1.1" 200 64
truncated line from a log rotation
10.0.0.7 - - [02/Jan/2027:10:00:04 +0000] "GET /healthz HTTP/1.1" 200 2
10.0.0.8 - - [02/Jan/2027:10:00:05 +0000] "GET /api/search HTTP/1.1" 404 0
DATA
# >>> answer
# Field 9 is the status only on well-formed lines; check it is 3 digits before counting.
awk '$9 ~ /^[0-9][0-9][0-9]$/ { n[$9]++ } END { for (s in n) print s, n[s] }' access.log | sort
# <<< answer
