# OpenAI — Intermediate

## Stateful Conversations With Hosted Tools (Responses API)

**The Assistants API was shut down on 26 Aug 2026; use the Responses API.** (Source: OpenAI's Assistants migration guide.) State now lives in a **Conversation** object instead of a persistent "assistant" — pass your instructions/tools with each call instead of storing them server-side, and attach hosted tools like `file_search` and `code_interpreter` directly on the `responses.create` call.

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs

# Upload a file (e.g., your Kubernetes configs) and index it for search
with open("production.yaml", "rb") as f:
    uploaded = client.files.create(file=f, purpose="assistants")
vector_store = client.vector_stores.create(name="devops-docs")
client.vector_stores.files.create(vector_store_id=vector_store.id, file_id=uploaded.id)

# Create a conversation to hold state across turns (replaces a persistent thread)
conversation = client.conversations.create(items=[])

# First turn: ask a question, with hosted tools attached directly on the call
response = client.responses.create(
    model=OPENAI_MODEL,
    conversation=conversation.id,
    instructions="You are an expert DevOps engineer. Analyze configs, write scripts, explain concepts.",
    input="Analyze this Kubernetes config for security issues",
    tools=[
        {"type": "file_search", "vector_store_ids": [vector_store.id]},
        {"type": "code_interpreter", "container": {"type": "auto"}},
    ],
)
print(response.output_text)

# Later turn: same conversation id carries the history forward automatically
response = client.responses.create(
    model=OPENAI_MODEL,
    conversation=conversation.id,
    input="Now write a one-line fix for the issue you found",
)
print(response.output_text)
```

## Vision and Multimodal

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
import base64

# Analyze an image
with open("architecture-diagram.png", "rb") as f:
    image_data = base64.b64encode(f.read()).decode("utf-8")

response = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[{
        "role": "user",
        "content": [
            {
                "type": "image_url",
                "image_url": {
                    "url": f"data:image/png;base64,{image_data}",
                    "detail": "high"  # "low"=faster/cheaper, "high"=detailed analysis
                }
            },
            {
                "type": "text",
                "text": "Identify all AWS services in this architecture and explain the data flow"
            }
        ]
    }],
    max_completion_tokens=25000,  # limit includes reasoning tokens; OpenAI's reasoning guide suggests reserving 25,000
)
print(response.choices[0].message.content)

# From URL (public images)
response = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[{
        "role": "user",
        "content": [
            {"type": "image_url", "image_url": {"url": "https://example.com/diagram.png"}},
            {"type": "text", "text": "What does this diagram show?"}
        ]
    }]
)
```
