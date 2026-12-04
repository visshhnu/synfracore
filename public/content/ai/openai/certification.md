# OpenAI API Certification Guide

## Certifications Available

| Cert / Course | Provider | Cost | Format |
|---------------|----------|------|--------|
| **Azure AI Engineer (AI-102)** | Microsoft | $165 | MCQ — covers Azure OpenAI |
| **DeepLearning.AI Prompt Engineering** | DL.AI/OpenAI | Free | Practical notebooks |
| **AWS Certified ML Specialty** | AWS | $300 | MCQ — covers SageMaker + Bedrock |

---

## OpenAI API — Core Patterns

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from openai import OpenAI
client = OpenAI()  # reads OPENAI_API_KEY from environment

# CHAT COMPLETIONS
response = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[
        {"role": "system", "content": "You are a helpful coding assistant."},
        {"role": "user", "content": "Write a Python function to reverse a string"},
    ],
    temperature=0.3,     # 0=deterministic, 1=balanced, 2=creative
    max_tokens=500,
)
print(response.choices[0].message.content)
print(f"Tokens: {response.usage.total_tokens}")

# STREAMING
stream = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[{"role": "user", "content": "Tell me a story"}],
    stream=True,
)
for chunk in stream:
    if chunk.choices[0].delta.content is not None:
        print(chunk.choices[0].delta.content, end="", flush=True)

# FUNCTION CALLING / TOOL USE
tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get current weather for a city",
        "parameters": {
            "type": "object",
            "properties": {
                "city": {"type": "string"},
                "units": {"type": "string", "enum": ["celsius", "fahrenheit"]},
            },
            "required": ["city"],
        },
    }
}]
response = client.chat.completions.create(
    model=OPENAI_MODEL, messages=[{"role": "user", "content": "Weather in Mumbai?"}],
    tools=tools, tool_choice="auto",
)
tool_call = response.choices[0].message.tool_calls[0]
# tool_call.function.name = "get_weather"
# tool_call.function.arguments = '{"city": "Mumbai"}'

# EMBEDDINGS
embedding = client.embeddings.create(
    input="LangChain is a framework for LLM applications",
    model="text-embedding-3-small"
)
vector = embedding.data[0].embedding  # list of 1536 floats

# STRUCTURED OUTPUT (Pydantic)
# `.parse()` moved out of `beta` in the OpenAI SDK — `(needs verification —
# confirm the current method path, client.chat.completions.parse vs. the
# Responses API, against OpenAI's current API reference)`
from pydantic import BaseModel
class Analysis(BaseModel):
    sentiment: str
    confidence: float
    key_points: list[str]

response = client.chat.completions.parse(
    model=OPENAI_MODEL,
    messages=[{"role": "user", "content": "Analyse: Great product!"}],
    response_format=Analysis,
)
result = response.choices[0].message.parsed
```

---

## Model Selection Guide

Model names, capabilities, and pricing all change over time — check your provider's current docs/pricing page before choosing. As a rough shape across providers: a flagship multimodal/chat model, a smaller cheaper variant of it, a dedicated reasoning model for math/multi-step problems, and separate models for embeddings, speech-to-text, and image generation.

| Model type | What it's for |
|-------|----------|
| Flagship chat/multimodal | Vision, complex reasoning, general-purpose use |
| Smaller/cheaper chat variant | Most everyday tasks at lower cost and latency |
| Reasoning model | Complex multi-step reasoning, math, coding problems |
| Embedding model | Turning text into vectors for search/RAG |
| Speech-to-text model | Transcription |
| Image generation model | Generating images from text |

---

## Azure OpenAI (AI-102 focus)

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from openai import AzureOpenAI

client = AzureOpenAI(
    azure_endpoint="https://myresource.openai.azure.com/",
    api_key="...",
    api_version="2024-02-01"
)
response = client.chat.completions.create(
    model=OPENAI_MODEL,          # your deployment name in Azure
    messages=[{"role": "user", "content": "Hello"}]
)
# Azure adds: content filtering, private networking, VNET, compliance
```

## Study Resources

- **OpenAI Cookbook** (cookbook.openai.com) — practical examples, free
- **DeepLearning.AI short courses** — prompt engineering, function calling (free)
- **OpenAI API docs** (platform.openai.com/docs) — always current
- **Microsoft Learn** — AI-102 learning path (free labs + sandbox)

## Revision Notes
```
CHAT COMPLETIONS: messages array → system/user/assistant roles
temperature: 0=deterministic (structured tasks) | 1=balanced | 2=creative

FUNCTION CALLING:
  Define JSON schema → model returns {name, arguments} → execute → feed back
  tool_choice: "auto" (model decides) | "required" | specific function name

STRUCTURED OUTPUT: client.chat.completions.parse + Pydantic (`.parse()` moved out of `beta` — verify current path)
  Guarantees JSON matching your schema — no parsing errors

MODELS: check your provider's current docs for available models and their tradeoffs (cost, speed, reasoning depth) rather than memorising a fixed list
EMBEDDINGS: 1536 dims (small) | 3072 dims (large) — use for RAG/search

RATE LIMITS: handle 429 with exponential backoff
TOKEN COSTS: input < output — keep prompts efficient
```
