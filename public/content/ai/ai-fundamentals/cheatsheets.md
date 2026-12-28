# AI Fundamentals — Cheatsheet

```python
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
# ── ANTHROPIC CLAUDE ──────────────────────────────────────
import anthropic
client = anthropic.Anthropic()  # ANTHROPIC_API_KEY env var

# Models — price per 1M input/output tokens (Claude models overview, platform.claude.com, read 2026-12-23)
# claude-fable-5-2:   $8/$40            — most capable, long-horizon agentic work
# claude-opus-5-6:    $4/$20            — the docs' default starting point
# claude-sonnet-5-6:  $2/$10            — speed + intelligence
# claude-haiku-5-5:   from $0.10/$0.50  — fastest/cheapest

# Basic call
r = client.messages.create(
    model=MODEL,
    max_tokens=1024,
    system="You are a helpful assistant.",
    messages=[{"role": "user", "content": "Hello"}]
)
text = "".join(b.text for b in r.content if b.type == "text")  # current models can put a thinking block first
print(f"In: {r.usage.input_tokens}, Out: {r.usage.output_tokens}")

# Multi-turn conversation
messages = [
    {"role": "user", "content": "What is Docker?"},
    {"role": "assistant", "content": "Docker is a containerization platform..."},
    {"role": "user", "content": "How does it compare to VMs?"}
]
r = client.messages.create(model=MODEL, max_tokens=1024, messages=messages)

# Streaming
with client.messages.stream(
    model=MODEL, max_tokens=1024,
    messages=[{"role": "user", "content": "Write a long essay"}]
) as stream:
    for chunk in stream.text_stream:
        print(chunk, end="", flush=True)

# Vision
import base64
img = base64.b64encode(open("image.png","rb").read()).decode()
r = client.messages.create(
    model=MODEL, max_tokens=1024,
    messages=[{"role": "user", "content": [
        {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": img}},
        {"type": "text", "text": "Describe this image"}
    ]}]
)

# Tool use
tools = [{"name": "search", "description": "Search the web",
          "input_schema": {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]}}]
r = client.messages.create(model=MODEL, max_tokens=1024, tools=tools,
    messages=[{"role": "user", "content": "What is the latest Kubernetes version?"}])

# ── OPENAI ────────────────────────────────────────────────
from openai import OpenAI
client = OpenAI()  # OPENAI_API_KEY env var

# Models (OpenAI models and deprecations pages, developers.openai.com, read 2026-12-23):
#   gpt-6.3-astra (flagship) | gpt-6.2-sol | gpt-6.1-terra | gpt-6-luna ($0.10/$0.50 per 1M, most efficient)
#   gpt-4o and gpt-4o-mini shut down Jan 14, 2027; o1 and o3-mini shut down Oct 23, 2026
r = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[{"role": "user", "content": "Hello"}],
    reasoning_effort="low",  # GPT-6 models are reasoning models: set effort, not temperature/top_p
    max_completion_tokens=25000,  # limit includes reasoning tokens; OpenAI's reasoning guide suggests reserving 25,000
)
text = r.choices[0].message.content

# JSON mode
r = client.chat.completions.create(
    model=OPENAI_MODEL,
    response_format={"type": "json_object"},
    messages=[{"role": "system", "content": "Respond with JSON"},
              {"role": "user", "content": "List top 3 programming languages as JSON"}]
)
import json; data = json.loads(r.choices[0].message.content)

# Embeddings
r = client.embeddings.create(model="text-embedding-3-small", input=["text to embed"])
embedding = r.data[0].embedding  # list of 1536 floats

# ── KEY CONCEPTS ──────────────────────────────────────────
# Token ≈ 4 chars ≈ 0.75 words
# Temperature: 0=least random (not guaranteed identical), 0.7=balanced, 1=creative
#   (the Claude API removed temperature/top_p/top_k in API version 2026-10-21:
#    steer Claude with the prompt and the effort setting instead)
# Context window: max tokens in+out (current Claude models: 1M; gpt-6-luna: 1,050,000)
# Hallucination: model generates plausible but wrong information
# RAG: inject retrieved context to ground responses in facts
# Fine-tuning: update model weights on your data (expensive)
# Prompt caching: reuse expensive context, save 90% cost
# Tool use: model requests function execution with structured args

# ── COST ESTIMATION ───────────────────────────────────────
# 1000-word essay = ~1333 tokens
# Claude Sonnet 5.6: 1333 output tokens × $10/1M ≈ $0.013 to generate
# gpt-6-luna:        1333 output tokens × $0.50/1M ≈ $0.0007 to generate
# Cost optimization: cache repeated context, use smaller models for simple tasks
```
