# LLM Engineering Cheatsheet

## API Quick Reference

### OpenAI
```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from openai import OpenAI
client = OpenAI()

# Chat
resp = client.chat.completions.create(
    model=OPENAI_MODEL,           # e.g. gpt-6-luna for cheap, gpt-6.3-astra for hard reasoning
    messages=[{"role": "system", "content": "..."}, {"role": "user", "content": "..."}],
    reasoning_effort="low",  # GPT-6 models are reasoning models: set effort, not temperature/top_p
    max_completion_tokens=25000,  # limit includes reasoning tokens; OpenAI's reasoning guide suggests reserving 25,000
)
text = resp.choices[0].message.content
tokens = resp.usage.total_tokens

# Embed
emb = client.embeddings.create(model="text-embedding-3-small", input="text")
vector = emb.data[0].embedding  # 1536-dim list
```

### Anthropic Claude
```python
import os
import anthropic

MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
client = anthropic.Anthropic()
msg = client.messages.create(
    model=MODEL, max_tokens=1024,
    system="...", messages=[{"role": "user", "content": "..."}]
)
print("".join(b.text for b in msg.content if b.type == "text"))
```

## Model Selection

Check your provider's current docs for available models, pricing, and context-window sizes — these change often enough that specific numbers here would go stale. As a rough shape: a flagship model for complex reasoning, a smaller/cheaper variant for simple tasks, a dedicated embedding model, and (optionally) a locally-run open-source model for free/private inference.

## Token Math
- 1 token ≈ 0.75 words (rough estimate, varies by tokenizer and language)
- Check your provider's current pricing page for per-token cost — it changes by model and over time

## Chunking Reference
| Strategy | Chunk Size | Overlap | Best For |
|----------|-----------|---------|---------|
| Fixed | 512 tokens | 50 | Dense prose |
| Semantic | Paragraph | 0 | Structured docs |
| Recursive | 1000 chars | 100 | General purpose |
| Sentence | 1-5 sentences | 1 | Q&A |

## RAG Quality Metrics (RAGAS)
| Metric | Good | Description |
|--------|------|-------------|
| Faithfulness | > 0.9 | Answer grounded in context |
| Answer Relevancy | > 0.85 | Answer addresses question |
| Context Recall | > 0.8 | Relevant docs retrieved |
| Context Precision | > 0.7 | Retrieved docs are useful |

## Common Errors
| Error | Fix |
|-------|-----|
| 429 Rate limit | Exponential backoff: 1s, 2s, 4s, 8s + jitter |
| Context too long | Truncate chunks, reduce system prompt |
| Hallucination | Add RAG context, lower temperature |
| Slow response | Use mini model, enable streaming, cache |
| Empty output | Increase max_tokens, check stop sequences |

## Ollama Local Setup
```bash
curl https://ollama.com/install.sh | sh
ollama pull llama3.1        # 4.7 GB
ollama pull nomic-embed-text # embeddings

# Use like OpenAI
from openai import OpenAI
client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")
```
