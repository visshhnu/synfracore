#!/usr/bin/env bash
# sh13: strip ANSI colour codes from CI output before grepping it.
# Edge case: codes with several parameters, like ESC[1;31m.
set -euo pipefail
printf '\033[32mPASS\033[0m unit\n\033[1;31mFAIL\033[0m e2e: timeout\n' > ci.log
# >>> answer
sed -E 's/\x1B\[[0-9;]*[A-Za-z]//g' ci.log | grep -c '^FAIL'
sed -E 's/\x1B\[[0-9;]*[A-Za-z]//g' ci.log
# <<< answer
