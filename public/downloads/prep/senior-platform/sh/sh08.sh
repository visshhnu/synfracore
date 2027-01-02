#!/usr/bin/env bash
# sh08: every distinct image a set of pods uses. Edge case: init containers count too.
set -euo pipefail
cat > pods.json <<'DATA'
{"items":[
 {"spec":{"initContainers":[{"image":"registry.example.com/migrate:2.1.0"}],
          "containers":[{"image":"registry.example.com/api:1.4.2"},{"image":"registry.example.com/proxy:0.9"}]}},
 {"spec":{"containers":[{"image":"registry.example.com/api:1.4.2"}]}}
]}
DATA
# >>> answer
# your answer here
# <<< answer
