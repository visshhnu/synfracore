#!/usr/bin/env bash
# sh04: change `timeout` only inside the [database] section of an INI file.
# Edge case: the same key exists in other sections and must not change.
set -euo pipefail
cat > app.ini <<'DATA'
[server]
timeout = 30
[database]
host = db-1
timeout = 5
[cache]
timeout = 2
DATA
# >>> answer
# your answer here
# <<< answer
