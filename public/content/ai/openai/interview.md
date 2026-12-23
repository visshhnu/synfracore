# OpenAI API Interview Questions

## Core Concepts

**Q: Chat completions API**

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from openai import OpenAI
client = OpenAI()

response = client.chat.completions.create(
    model=OPENAI_MODEL,    # e.g. gpt-6.3-astra (flagship) | gpt-6.2-sol (everyday) | gpt-6-luna (cheapest)
    messages=[
        {"role": "system", "content": "You are a DevOps expert."},
        {"role": "user", "content": "Explain Kubernetes pods"}
    ],
    reasoning_effort="low",  # GPT-6 models are reasoning models: set effort, not temperature/top_p
    max_completion_tokens=25000,  # limit includes reasoning tokens; OpenAI's reasoning guide suggests reserving 25,000
)
print(response.choices[0].message.content)
print(response.usage)  # prompt_tokens, completion_tokens, total_tokens
```

**Q: Function calling**

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
tools = [{"type": "function", "function": {
    "name": "get_weather", "description": "Get weather for a city",
    "parameters": {"type": "object",
        "properties": {"city": {"type": "string"}}, "required": ["city"]}}}]

# Round 1: LLM decides to call function
resp = client.chat.completions.create(model=OPENAI_MODEL, messages=msgs, tools=tools)
tool_call = resp.choices[0].message.tool_calls[0]
result = get_weather(json.loads(tool_call.function.arguments)["city"])

# Round 2: provide result, get final answer
msgs += [resp.choices[0].message,
    {"role": "tool", "tool_call_id": tool_call.id, "content": json.dumps(result)}]
final = client.chat.completions.create(model=OPENAI_MODEL, messages=msgs)
```

**Q: Structured output and embeddings**

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from pydantic import BaseModel

class Info(BaseModel):
    company: str
    technologies: list[str]

# Guaranteed JSON matching Pydantic schema — via the Responses API
resp = client.responses.parse(
    model=OPENAI_MODEL, input=[...], text_format=Info)
data = resp.output_parsed

# Embeddings for RAG
emb = client.embeddings.create(
    input=["Kubernetes is container orchestration"],
    model="text-embedding-3-small").data[0].embedding   # 1536-dim vector
```

**Q: Production best practices**

```python
import backoff
from openai import RateLimitError

@backoff.on_exception(backoff.expo, RateLimitError, max_tries=5)
def call_llm(msgs): return client.chat.completions.create(...)

# Streaming for responsive UX
for chunk in client.chat.completions.create(..., stream=True):
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="")
```

Rules: retry on rate limits, stream for UX, log token usage, semantic cache with Redis, sanitise input (prompt injection), route simple tasks to a smaller/cheaper model.

## Revision Notes
```
MODELS: check your provider's current docs for available models and their tradeoffs (cost, speed, reasoning depth) rather than memorising a fixed list
text-embedding-3-small (1536d) | text-embedding-3-large (3072d, higher-dimensional)

CHAT: messages=[system/user/assistant/tool] | temperature | max_tokens
JSON MODE: response_format={"type":"json_object"}
FUNCTION CALLING: tools list -> LLM calls -> execute -> append result -> final
STRUCTURED OUTPUT: client.responses.parse + Pydantic model, text_format=Model (guaranteed schema)
EMBEDDINGS: .embeddings.create -> vector -> cosine similarity -> RAG

PRODUCTION:
Retry with backoff | Stream for UX | Log token usage
Semantic cache | Sanitise user input | Use mini models
```
