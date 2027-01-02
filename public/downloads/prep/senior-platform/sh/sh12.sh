#!/usr/bin/env bash
# sh12: run a check for many hosts in parallel with xargs -P.
# Edge case: passing the host into `bash -c` safely; splicing {} into the script text is unsafe.
set -euo pipefail
printf '%s\n' web-1 web-2 "db 1" > hosts.txt
# >>> answer
# your answer here
# <<< answer
