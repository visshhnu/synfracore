#!/usr/bin/env bash
# sh07: list pods that are not Running from `kubectl get pods -o json` output.
# Edge case: a pod that was just created has no status.phase yet.
set -euo pipefail
cat > pods.json <<'DATA'
{"items":[
 {"metadata":{"name":"api-1"},"status":{"phase":"Running"}},
 {"metadata":{"name":"api-2"},"status":{"phase":"Pending"}},
 {"metadata":{"name":"job-7"},"status":{"phase":"Failed"}},
 {"metadata":{"name":"new-0"},"status":{}}
]}
DATA
# >>> answer
# your answer here
# <<< answer
