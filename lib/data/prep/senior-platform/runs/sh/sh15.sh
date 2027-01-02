#!/usr/bin/env bash
# sh15: merge an environment override file onto base config. Edge case: arrays are replaced,
# not appended, and nested keys are merged, not overwritten.
set -euo pipefail
cat > base.json <<'DATA'
{"replicas":2,"resources":{"cpu":"250m","memory":"256Mi"},"allowedOrigins":["https://a.example.com","https://b.example.com"]}
DATA
cat > prod.json <<'DATA'
{"replicas":6,"resources":{"memory":"1Gi"},"allowedOrigins":["https://shop.example.com"]}
DATA
# >>> answer
# `*` merges objects recursively; arrays and scalars on the right win as a whole.
jq -c -s '.[0] * .[1]' base.json prod.json
# <<< answer
