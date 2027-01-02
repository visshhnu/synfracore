#!/usr/bin/env bash
# sh09: export a JSON list of alerts to CSV. Edge case: a summary contains commas and quotes.
set -euo pipefail
cat > alerts.json <<'DATA'
[{"name":"HighErrorRate","severity":"page","summary":"5xx > 2%, route /api/pay"},
 {"name":"DiskFilling","severity":"ticket","summary":"disk \"data\" at 91%"}]
DATA
# >>> answer
# your answer here
# <<< answer
