# Models stay in memory after a request (keep_alive, 5 minutes by default).
# See what is loaded, then unload one on purpose.
OLLAMA=http://ollama:11434
curl -s "$OLLAMA/api/generate" -d '{"model": "granite4.2:3b", "prompt": "ok", "think": false, "stream": false}' > /dev/null
curl -s "$OLLAMA/api/ps" | jq -r '.models[] | "loaded: \(.name)  \(.size / 1e9 * 10 | round / 10) GB in memory  context \(.context_length)"' | sort
curl -s "$OLLAMA/api/generate" -d '{"model": "granite4.2:3b", "keep_alive": 0}' | jq -r '"unload request: done_reason=\(.done_reason)"'
sleep 2
curl -s "$OLLAMA/api/ps" | jq -r '[.models[].name] | "still loaded: \(if length == 0 then "none" else join(", ") end)"'
