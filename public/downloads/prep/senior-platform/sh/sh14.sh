#!/usr/bin/env bash
# sh14: read a host list line by line. Edge cases: the last line has no newline, a line has
# leading spaces, and one contains a backslash.
set -euo pipefail
printf 'web-1\n  web-2\nC:\\temp\nlast-host' > hosts.txt
# >>> answer
# your answer here
# <<< answer
