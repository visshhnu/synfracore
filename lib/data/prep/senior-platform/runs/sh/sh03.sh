#!/usr/bin/env bash
# sh03: total bytes sent. Edge case: the bytes field is "-" when nothing was sent.
set -euo pipefail
cat > access.log <<'DATA'
10.0.0.5 "GET /a" 200 1500
10.0.0.6 "GET /b" 304 -
10.0.0.5 "GET /c" 200 2500
10.0.0.7 "HEAD /d" 200 -
DATA
# >>> answer
# awk treats "-" as 0 anyway, but say so on purpose and print an integer, not 4e+03.
awk '$NF != "-" { total += $NF } END { printf "%d\n", total }' access.log
# <<< answer
