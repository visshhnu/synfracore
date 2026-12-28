# OpenAI API Certification Guide

## Certifications Available

| Cert / Course | Provider | Cost | Format |
|---------------|----------|------|--------|
| **DeepLearning.AI Prompt Engineering** | DL.AI/OpenAI | Free | Practical notebooks |
| **AWS Certified Machine Learning Engineer – Associate (MLA-C01)** | AWS | Check the official site | 65 questions, 130 min — SageMaker AI + ML workloads |

_Checked 2026-12-23 against the official pages:_
- _**Azure AI Engineer Associate (AI-102) is retired.** Microsoft's page says "This certification and the renewal assessment are retired" and names no replacement (learn.microsoft.com)._
- _**AWS Certified Machine Learning – Specialty (MLS-C01) is retired**: the last day to take it was March 31, 2026, and AWS recommends the Machine Learning Engineer – Associate instead (aws.amazon.com)._
- _MLA-C01 is being updated: AWS's page (read 2026-12-28) calls the updated beta **ME1-C02** in its exam table and **MLA-C02** in its notice; the beta is English only, at $75 USD (beta pricing). The page says MLA-C01 stays available in all languages, English included, until January 13, 2027; an older beta key-dates line on the same page says September 28, 2026 for English, but the notice and exam text give January 13, 2027. Check the AWS page before booking._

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
    reasoning_effort="low",  # GPT-6 models are reasoning models: set effort, not temperature/top_p
    max_completion_tokens=25000,  # limit includes reasoning tokens; OpenAI's reasoning guide suggests reserving 25,000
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

# STRUCTURED OUTPUT (Pydantic) — via the Responses API
from pydantic import BaseModel
class Analysis(BaseModel):
    sentiment: str
    confidence: float
    key_points: list[str]

response = client.responses.parse(
    model=OPENAI_MODEL,
    input=[{"role": "user", "content": "Analyse: Great product!"}],
    text_format=Analysis,
)
result = response.output_parsed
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

## Azure OpenAI

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from openai import AzureOpenAI

client = AzureOpenAI(
    azure_endpoint="https://myresource.openai.azure.com/",
    api_key="...",
    api_version="2024-02-01"  # check Azure's docs for the current api_version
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
- **Microsoft Learn** — free Azure OpenAI and Microsoft Foundry modules (the AI-102 exam itself is retired)

## Revision Notes
```
CHAT COMPLETIONS: messages array → system/user/assistant roles
reasoning_effort: none | low | medium (default) | high | xhigh | max (GPT-6 reasoning models)
max_completion_tokens: output limit incl. reasoning tokens (max_tokens is deprecated)
temperature/top_p: omit on GPT-6 at default effort — a custom value can be rejected

FUNCTION CALLING:
  Define JSON schema → model returns {name, arguments} → execute → feed back
  tool_choice: "auto" (model decides) | "required" | specific function name

STRUCTURED OUTPUT: client.responses.parse + Pydantic (text_format=Model)
  Guarantees JSON matching your schema — no parsing errors

MODELS: check your provider's current docs for available models and their tradeoffs (cost, speed, reasoning depth) rather than memorising a fixed list
EMBEDDINGS: 1536 dims (small) | 3072 dims (large) — use for RAG/search

RATE LIMITS: handle 429 with exponential backoff
TOKEN COSTS: input < output — keep prompts efficient
```
