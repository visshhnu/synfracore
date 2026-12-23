# OpenAI API Overview

**Before you start:** basic Python and comfort with calling a REST API (or a Python SDK wrapping one) are assumed. No prior AI/ML experience is required — everything used here is explained as it comes up.

## What is the OpenAI API?

The OpenAI API provides programmatic access to OpenAI's models including the GPT-6 family (gpt-6.3-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6-luna), the gpt-image models, transcription and realtime voice models, and text-embedding models. It is the most widely used LLM API in production applications.

## Why This Exists (The Hook)

Training a frontier model like OpenAI's GPT-6 family from scratch costs many millions of dollars and requires infrastructure almost no company has. The OpenAI API is what makes that model useful to everyone else: instead of training your own, you send a request over HTTPS with your prompt, and OpenAI runs the model on their infrastructure and sends back the result — you pay only for the tokens you actually use, with zero training cost or GPU management on your end.

**Analogy** — Think of the OpenAI API like an electricity grid instead of owning a power plant. Building and running a power plant (training a foundation model) is enormous, specialized infrastructure that almost nobody needs to own directly. Instead, you plug into the grid (call the API) and pay for exactly what you consume (tokens), and the utility company (OpenAI) handles generation, maintenance, and keeping the lights on at massive scale.

**Try it (2 minutes)** — Reason through the cost math without writing any code: a typical support-ticket classification call might send 200 input tokens and receive 20 output tokens. Look up your provider's current per-token price for a flagship model versus its smaller/cheaper variant, and roughly compare the cost of running that call on each. At 10,000 requests a day, does that difference matter enough to justify testing whether the cheaper model is accurate enough for the task first?

## Available Models

```conceptgrid
{
  "boxes": [
    { "title": "Chat / Text", "description": "gpt-6.3-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6-luna -- generation and reasoning", "color": "blue" },
    { "title": "Embeddings", "description": "text-embedding-3-small/large -- text to vectors, for search/RAG", "color": "purple" },
    { "title": "Image Generation", "description": "gpt-image-2.5-sunburst, gpt-image-2.5-flare", "color": "amber" },
    { "title": "Speech", "description": "gpt-transcribe (speech to text), gpt-realtime-2.1 (voice)", "color": "green" }
  ]
}
```

```
CHAT / TEXT GENERATION (all are reasoning models; you set the effort):
  gpt-6.3-astra       — flagship, complex reasoning and coding
  gpt-6.2-sol         — balances intelligence and cost: everyday work, agents
  gpt-6.1-terra       — fast and efficient: visual reasoning, computer use, writing
  gpt-6-luna          — most efficient: high-volume, focused tasks

EMBEDDINGS:
  text-embedding-3-small  — 1536 dims, cheapest, good quality
  text-embedding-3-large  — 3072 dims, higher-dimensional
  text-embedding-ada-002  — older generation, still listed in the embeddings guide

IMAGE GENERATION:
  gpt-image-2.5-sunburst — most capable image generation and editing
  gpt-image-2.5-flare    — fast, everyday image generation

SPEECH:
  gpt-transcribe       — transcription of recorded audio (audio → text)
  gpt-live-transcribe  — low-latency realtime transcription
  gpt-realtime-2.1     — realtime voice model with tool use

SHUT DOWN OR SHUTTING DOWN (replacement in brackets):
  gpt-4o, gpt-4o-mini            — shut down Jan 14, 2027 (gpt-6-luna)
  o1, o3-mini, gpt-4, gpt-4-turbo — shut down Oct 23, 2026 (gpt-5.6-sol)
  gpt-3.5-turbo, o4-mini         — shut down Oct 23, 2026 (gpt-5.6-terra)
  o3                             — shut down Dec 11, 2026 (gpt-6.2-sol)
  dall-e-2, dall-e-3             — shut down May 12, 2026
  tts-1, tts-1-hd                — shut down Jan 6, 2027 (gpt-realtime-2.1-mini)
  whisper-1                      — shuts down Feb 26, 2027 (gpt-transcribe)

MODERATION:
  omni-moderation-latest — check content for policy violations (free)
```

Model names and dates above are from OpenAI's models and deprecations pages (developers.openai.com, read 2026-12-23). OpenAI renames and retires models often — check developers.openai.com/api/docs/models for the current list.

## Core API Usage

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from openai import OpenAI
client = OpenAI()  # reads OPENAI_API_KEY from environment

# Chat completion
response = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Explain quantum entanglement simply."}
    ],
    reasoning_effort="low",  # GPT-6 models are reasoning models: set effort, not temperature/top_p
    max_completion_tokens=25000,  # limit includes reasoning tokens; OpenAI's reasoning guide suggests reserving 25,000
)
print(response.choices[0].message.content)
print(f"Tokens used: {response.usage.total_tokens}")

# Streaming
stream = client.chat.completions.create(
    model=OPENAI_MODEL, messages=[{"role": "user", "content": "Tell me a story"}],
    stream=True
)
for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="", flush=True)

# Embeddings
embedding_response = client.embeddings.create(
    model="text-embedding-3-small",
    input="The quick brown fox jumps over the lazy dog"
)
vector = embedding_response.data[0].embedding  # list of 1536 floats

# Function calling (tool use)
tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get current weather for a location",
        "parameters": {
            "type": "object",
            "properties": {
                "location": {"type": "string", "description": "City name"},
                "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]}
            },
            "required": ["location"]
        }
    }
}]
response = client.chat.completions.create(
    model=OPENAI_MODEL, messages=[{"role": "user", "content": "What's the weather in London?"}],
    tools=tools, tool_choice="auto"
)
# Check if model wants to call a tool
if response.choices[0].finish_reason == "tool_calls":
    tool_call = response.choices[0].message.tool_calls[0]
    print(f"Tool: {tool_call.function.name}, Args: {tool_call.function.arguments}")

# Vision (multimodal)
response = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[{"role": "user", "content": [
        {"type": "text", "text": "What is in this image?"},
        {"type": "image_url", "image_url": {"url": "https://example.com/image.jpg"}}
    ]}]
)
```

## Pricing and Cost Management

Pricing, rate limits, and context-window sizes all change as providers ship new models — check `platform.openai.com` for the current numbers rather than memorising any of them.

```
COST OPTIMIZATION (concepts, not fixed numbers):
  Route simple tasks to a smaller/cheaper model instead of the flagship one
  Prompt caching: repeated system prompts can be cached at a reduced cost
  Batch API: asynchronous processing, usually discounted, for non-real-time work
  Set max_tokens to limit output length
  Stream responses to improve perceived latency

LIMITS:
  Rate limits: tier-based (TPM and RPM) — check your account's usage page
  Context window and max output length: both vary by model — check the
  model's own page in your provider's current docs before assuming either
```

## Study Resources
- **OpenAI documentation** (platform.openai.com/docs) — official, comprehensive
- **OpenAI Cookbook** (github.com/openai/openai-cookbook) — code examples
- **DeepLearning.AI short courses** — free practical courses using OpenAI API
- **OpenAI community forum** (community.openai.com) — troubleshooting and tips
