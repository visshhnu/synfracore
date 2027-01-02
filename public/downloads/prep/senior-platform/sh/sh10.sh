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
# your answer here
# <<< answer
