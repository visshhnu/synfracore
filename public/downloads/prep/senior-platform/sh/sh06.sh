#!/usr/bin/env bash
# sh06: count lines in every .log file under a folder. Edge case: file names with spaces.
set -euo pipefail
mkdir -p logs/"node a" logs/b
printf 'x\ny\n' > logs/"node a"/"app 1.log"
printf 'z\n' > logs/b/app2.log
printf 'ignored\n' > logs/b/notes.txt
# >>> answer
# your answer here
# <<< answer
