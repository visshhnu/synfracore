#!/usr/bin/env bash
# rc01: a cleanup script with an unquoted variable. A folder name with a space breaks it.
set -uo pipefail
mkdir -p "build output/cache" keep
touch "build output/cache/a.tmp" keep/important.txt
dir="build output"
echo "--- buggy: rm -rf \$dir/cache (unquoted, and the echo shows what rm would receive)"
printf 'arg: [%s]\n' $dir/cache
echo "--- fixed: quote it, and refuse an empty value before deleting anything"
# >>> answer
: "${dir:?dir must be set}"
printf 'arg: [%s]\n' "$dir/cache"
rm -rf -- "$dir/cache"
ls "build output" | wc -l
ls keep
# <<< answer
