# The same server through its OpenAI-compatible endpoint: any client or
# gateway that speaks the Chat Completions format can use it unchanged.
OLLAMA=http://ollama:11434
curl -s "$OLLAMA/v1/chat/completions" -H "Content-Type: application/json" -d '{
  "model": "granite4.2:3b",
  "messages": [
    {"role": "system", "content": "You are an SRE assistant. Answer in at most two sentences."},
    {"role": "user", "content": "A pod is in CrashLoopBackOff. What are the first two commands you run?"}
  ],
  "reasoning_effort": "none",
  "seed": 42
}' > r.json
jq -r '.choices[0].message.content' r.json
jq -r '"model: \(.model)  finish_reason: \(.choices[0].finish_reason)  usage: \(.usage.prompt_tokens) in / \(.usage.completion_tokens) out"' r.json
