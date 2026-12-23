# Measure, don't guess: output speed of both local models on this CPU, three
# runs each, with the model already loaded (the first request pays the load).
OLLAMA=http://ollama:11434
for m in granite4.2:3b qwen3.5:0.8b; do
  curl -s "$OLLAMA/api/generate" -d "{\"model\": \"$m\", \"prompt\": \"hi\", \"think\": false, \"stream\": false}" > /dev/null
  for i in 1 2 3; do
    curl -s "$OLLAMA/api/generate" -d "{\"model\": \"$m\", \"prompt\": \"List three causes of high p95 latency in an API.\", \"think\": false, \"stream\": false, \"options\": {\"seed\": $i, \"num_predict\": 96}}" \
      | jq -r --arg m "$m" '"\($m) run '"$i"': \(.eval_count) tokens, \(.eval_count / (.eval_duration / 1e9) * 10 | round / 10) tokens/s"'
  done
done
