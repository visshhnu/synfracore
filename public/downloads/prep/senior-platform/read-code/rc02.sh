#!/usr/bin/env bash
# rc02: a backup step pipes into gzip. Without pipefail the pipeline "succeeds" when the dump fails.
set -u
dump() { echo "partial data"; return 1; }   # stands in for a dump command that fails part way
echo "--- buggy: no pipefail"
dump | gzip > backup.gz
echo "exit status: $?"
echo "--- fixed: set -o pipefail (and check the status)"
# >>> answer
set -o pipefail
if dump | gzip > backup.gz; then
  echo "backup ok"
else
  echo "backup FAILED (status $?), not uploading"
fi
# <<< answer
