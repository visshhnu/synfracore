# The fallback model: a smaller Apache-2.0 Qwen model for laptops that
# can't hold the 3B model. Same API, same prompt.
OLLAMA=http://ollama:11434
curl -s "$OLLAMA/api/pull" -d '{"model": "qwen3.5:0.8b", "stream": false}' | jq -r .status
curl -s "$OLLAMA/api/generate" -d '{
  "model": "qwen3.5:0.8b",
  "prompt": "In one sentence: what does a Kubernetes readiness probe do?",
  "think": false,
  "stream": false,
  "options": {"seed": 42}
}' | jq -r '.response, "output tokens: \(.eval_count), output speed: \(.eval_count / (.eval_duration / 1e9) * 10 | round / 10) tokens/s"'
curl -s "$OLLAMA/api/tags" | jq -r '.models[] | select(.name == "qwen3.5:0.8b" or .name == "granite4.2:3b") | "\(.name)  \(.size / 1e9 * 10 | round / 10) GB  \(.details.parameter_size)"' | sort
