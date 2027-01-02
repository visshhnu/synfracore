#!/usr/bin/env bash
# sh12: run a check for many hosts in parallel with xargs -P.
# Edge case: passing the host into `bash -c` safely; splicing {} into the script text is unsafe.
set -euo pipefail
printf '%s\n' web-1 web-2 "db 1" > hosts.txt
# >>> answer
# The host arrives as "$1" (the `_` fills $0), so a value with spaces or symbols stays one argument.
# Parallel output order is not fixed, so sort it for a stable report.
tr '\n' '\0' < hosts.txt | xargs -0 -P 3 -I{} bash -c 'printf "checked [%s]\n" "$1"' _ {} | sort
# <<< answer
