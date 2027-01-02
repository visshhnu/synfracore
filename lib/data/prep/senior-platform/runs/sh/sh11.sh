#!/usr/bin/env bash
# sh11: report filesystems at 85% or more from `df -P`. Edge case: columns are separated by
# several spaces, so `cut -d' '` gives empty fields.
set -euo pipefail
cat > df.txt <<'DATA'
Filesystem     1024-blocks      Used Available Capacity Mounted on
/dev/sda1         41152736  37037462   4115274      91% /
tmpfs              8192000         0   8192000       0% /dev/shm
/dev/sdb1        103081248  87619060  15462188      85% /var/lib/data
DATA
# >>> answer
# awk splits on runs of blanks; +0 turns "91%" into 91.
awk 'NR > 1 && $5+0 >= 85 { print $6, $5 }' df.txt
# <<< answer
