#!/usr/bin/env bash
# sh14: read a host list line by line. Edge cases: the last line has no newline, a line has
# leading spaces, and one contains a backslash.
set -euo pipefail
printf 'web-1\n  web-2\nC:\\temp\nlast-host' > hosts.txt
# >>> answer
# IFS= keeps spaces, -r keeps backslashes, and `|| [ -n "$line" ]` reads the final unterminated line.
while IFS= read -r line || [ -n "$line" ]; do
  printf '[%s]\n' "$line"
done < hosts.txt
# <<< answer
