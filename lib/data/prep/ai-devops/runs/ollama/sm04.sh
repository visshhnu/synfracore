# Structured output: give the model a JSON schema so a pipeline can parse
# the answer, then validate it instead of trusting it.
OLLAMA=http://ollama:11434
curl -s "$OLLAMA/api/chat" -d '{
  "model": "granite4.2:3b",
  "messages": [{"role": "user", "content": "Classify this alert. Alert: llm-serve pod OOMKilled 8 times in 10 minutes, memory limit 4Gi."}],
  "format": {
    "type": "object",
    "properties": {
      "severity": {"type": "string", "enum": ["low", "medium", "high", "critical"]},
      "component": {"type": "string"},
      "likely_cause": {"type": "string"}
    },
    "required": ["severity", "component", "likely_cause"]
  },
  "think": false,
  "stream": false,
  "options": {"seed": 42}
}' | jq -r .message.content > answer.json
cat answer.json
jq -e '(.severity | IN("low", "medium", "high", "critical")) and (.component | type == "string") and (.likely_cause | type == "string")' answer.json > /dev/null \
  && echo "valid: matches the schema" || echo "INVALID: reject and retry"
