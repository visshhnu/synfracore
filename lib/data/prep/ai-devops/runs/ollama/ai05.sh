# An AI-written incident summary, as a DRAFT for the on-call engineer. The
# input is the grouped incident list (task ai04), not raw logs or secrets.
OLLAMA=http://ollama:11434
INCIDENTS='11:01 chat-api HighLatencyP95 warning x5
11:02 chat-api HighErrorRate critical x8
09:40 llm-serve PodOOMKilled critical x8'
jq -n --arg i "$INCIDENTS" '{
  model: "granite4.2:3b",
  messages: [
    {role: "system", content: "You write incident summaries for on-call engineers. Use only the facts given. Do not invent causes or numbers. Three bullet points, then one line starting with Next step:"},
    {role: "user", content: ("Open incidents (time, service, alert, severity, count):\n" + $i)}
  ],
  think: false, stream: false, options: {seed: 42}
}' > req.json
curl -s "$OLLAMA/api/chat" -d @req.json | jq -r .message.content
echo "---"
echo "status: DRAFT - a human reviews it before it is posted"
