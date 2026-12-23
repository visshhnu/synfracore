# One request to the native API, then the timing fields every LLMOps
# dashboard is built on. Durations are in nanoseconds.
OLLAMA=http://ollama:11434
curl -s "$OLLAMA/api/generate" -d '{
  "model": "granite4.2:3b",
  "prompt": "In one sentence: what does a Kubernetes readiness probe do?",
  "think": false,
  "stream": false,
  "options": {"seed": 42}
}' > r.json
jq -r .response r.json
jq -r '"prompt tokens: \(.prompt_eval_count)\noutput tokens: \(.eval_count)\nload: \(.load_duration / 1e9 * 100 | round / 100) s\ntotal: \(.total_duration / 1e9 * 100 | round / 100) s\noutput speed: \(.eval_count / (.eval_duration / 1e9) * 10 | round / 10) tokens/s"' r.json
