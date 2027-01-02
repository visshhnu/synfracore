#!/usr/bin/env bash
# sh06: count lines in every .log file under a folder. Edge case: file names with spaces.
set -euo pipefail
mkdir -p logs/"node a" logs/b
printf 'x\ny\n' > logs/"node a"/"app 1.log"
printf 'z\n' > logs/b/app2.log
printf 'ignored\n' > logs/b/notes.txt
# >>> answer
# -print0 / -0 pass names with NUL separators, so spaces and newlines in names are safe.
find logs -type f -name '*.log' -print0 | sort -z | xargs -0 wc -l
# <<< answer
