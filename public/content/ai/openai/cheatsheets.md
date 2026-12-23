# OpenAI — Cheatsheet

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from openai import OpenAI
import json, base64

client = OpenAI()  # OPENAI_API_KEY env var

# ── MODELS ────────────────────────────────────────────────
# Check your provider's current docs for available models, pricing, and
# which one fits a given task (speed/cost vs. reasoning depth) — this
# changes often enough that it's not worth memorising specific numbers.

# ── CHAT COMPLETION ───────────────────────────────────────
r = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user",   "content": "What is Docker?"}
    ],
    reasoning_effort="low",  # GPT-6 models are reasoning models: set effort, not temperature/top_p
    max_completion_tokens=25000,  # limit includes reasoning tokens; OpenAI's reasoning guide suggests reserving 25,000
)
text = r.choices[0].message.content
tokens = r.usage.total_tokens

# Streaming
for chunk in client.chat.completions.create(
    model=OPENAI_MODEL, stream=True,
    messages=[{"role": "user", "content": "Write an essay"}]
):
    print(chunk.choices[0].delta.content or "", end="", flush=True)

# JSON mode
r = client.chat.completions.create(
    model=OPENAI_MODEL,
    response_format={"type": "json_object"},
    messages=[
        {"role": "system", "content": "Respond only with JSON."},
        {"role": "user", "content": "List 3 databases as JSON"}
    ]
)
data = json.loads(r.choices[0].message.content)

# ── FUNCTION CALLING ──────────────────────────────────────
tools = [{"type": "function", "function": {
    "name": "get_stock_price",
    "description": "Get current stock price",
    "parameters": {"type": "object",
        "properties": {"symbol": {"type": "string"}},
        "required": ["symbol"]}
}}]
r = client.chat.completions.create(model=OPENAI_MODEL, messages=[...], tools=tools, tool_choice="auto")

# ── EMBEDDINGS ────────────────────────────────────────────
r = client.embeddings.create(model="text-embedding-3-small", input=["Hello world"])
embedding = r.data[0].embedding  # list[float], 1536 dims

# Batch embeddings (more efficient)
texts = ["text 1", "text 2", "text 3"]
r = client.embeddings.create(model="text-embedding-3-small", input=texts)
embeddings = [item.embedding for item in r.data]

# ── VISION ────────────────────────────────────────────────
img = base64.b64encode(open("image.png","rb").read()).decode()
r = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[{"role": "user", "content": [
        {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{img}"}},
        {"type": "text", "text": "Describe this image"}
    ]}]
)

# ── IMAGE GENERATION (gpt-image; dall-e-2/3 shut down May 12, 2026) ──
import base64
r = client.images.generate(
    model="gpt-image-2.5-sunburst",
    prompt="A kubernetes cluster architecture diagram",
)
with open("diagram.png", "wb") as f:
    f.write(base64.b64decode(r.data[0].b64_json))  # gpt-image returns base64, not a URL

# ── SPEECH TO TEXT (gpt-transcribe; whisper-1 shuts down Feb 26, 2027) ──
with open("audio.mp3", "rb") as f:
    transcript = client.audio.transcriptions.create(model="gpt-transcribe", file=f)
print(transcript.text)
```
