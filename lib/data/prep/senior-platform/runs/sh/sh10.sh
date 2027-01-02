#!/usr/bin/env bash
# sh10: join service owners onto an inventory. Edge case: a service with no owner must still show.
set -euo pipefail
cat > owners.txt <<'DATA'
api payments-team
web frontend-team
DATA
cat > inventory.txt <<'DATA'
api 6
worker 3
web 4
DATA
# >>> answer
# NR==FNR is true only while reading the first file: load owners, then print every inventory row.
awk 'NR==FNR { owner[$1] = $2; next } { print $1, $2, (($1 in owner) ? owner[$1] : "NO-OWNER") }' owners.txt inventory.txt
# <<< answer
