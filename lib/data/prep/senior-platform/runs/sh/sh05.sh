#!/usr/bin/env bash
# sh05: print log lines between two ISO timestamps (inclusive).
# Edge case: the exact start time may not appear in the file, so a sed /start/,/end/ range prints nothing.
set -euo pipefail
cat > app.log <<'DATA'
2027-01-02T09:58:00Z INFO start
2027-01-02T09:59:30Z WARN slow query
2027-01-02T10:01:10Z ERROR timeout calling payments
2027-01-02T10:04:59Z ERROR timeout calling payments
2027-01-02T10:05:01Z INFO recovered
DATA
# >>> answer
# ISO-8601 in one zone sorts as text, so a string compare works and does not need a match.
awk -v from="2027-01-02T10:00:00Z" -v to="2027-01-02T10:05:00Z" '$1 >= from && $1 <= to' app.log
# <<< answer
