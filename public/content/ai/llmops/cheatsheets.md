# LLMOps — Cheatsheet

A single-page reference covering cost tracking, tracing setup, retry/fallback, caching, LLM-as-judge, and the key metrics to monitor. See Fundamentals, Intermediate, and Advanced for the full reasoning behind each line here.

```python
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
# ── COST TRACKING ─────────────────────────────────────────
# Pricing changes over time and by provider — load current per-1M-token
# rates from your own config/env (see your provider's pricing page), never
# hard-code them in source.
import json
PRICES = json.loads(os.environ.get("LLM_PRICING_JSON", '{"default": {"in": 0, "out": 0}}'))

def estimate_cost(input_tokens: int, output_tokens: int, model: str = MODEL) -> float:
    p = PRICES.get(model, PRICES.get("default", {"in": 0, "out": 0}))
    return (input_tokens * p["in"] + output_tokens * p["out"]) / 1_000_000

# ── LANGSMITH SETUP ───────────────────────────────────────
# Set LANGCHAIN_API_KEY/LANGCHAIN_PROJECT in the environment (never
# hard-code a key) — tracing reads them automatically.
os.environ["LANGCHAIN_TRACING_V2"] = "true"
os.environ["LANGCHAIN_PROJECT"] = "production"
# All LangChain calls auto-traced in LangSmith dashboard

# ── RETRY + FALLBACK ──────────────────────────────────────
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
import anthropic

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(min=4, max=30),
    retry=retry_if_exception_type((anthropic.RateLimitError, anthropic.APIConnectionError))
)
def call_with_retry(messages: list, model=MODEL) -> str:
    r = anthropic.Anthropic().messages.create(
        model=model, max_tokens=1024, messages=messages
    )
    return "".join(b.text for b in r.content if b.type == "text")

# ── CACHING ───────────────────────────────────────────────
import hashlib, json
from functools import lru_cache

class ResponseCache:
    def __init__(self): self._cache = {}
    
    def get_or_generate(self, prompt: str, generate_fn) -> str:
        key = hashlib.md5(prompt.encode()).hexdigest()
        if key not in self._cache:
            self._cache[key] = generate_fn(prompt)
        return self._cache[key]

# ── EVALUATION TEMPLATE ───────────────────────────────────
def llm_as_judge(question: str, answer: str, rubric: str = "accuracy,helpfulness,conciseness") -> dict:
    """Use a smaller/cheaper model to score another model's output."""
    from openai import OpenAI
    r = OpenAI().chat.completions.create(
        model=OPENAI_MODEL,
        response_format={"type": "json_object"},
        messages=[{"role": "user", "content": f"""Rate this response on {rubric} (1-5 each).
Question: {question}
Answer: {answer}
JSON: {{"scores": {{"accuracy": N, "helpfulness": N, "conciseness": N}}, "reasoning": "..."}}"""}]
    )
    return json.loads(r.choices[0].message.content)

# ── KEY METRICS ───────────────────────────────────────────
# Latency:   Track p50/p95/p99 with histogram
# Cost:      $ per user, $ per feature, daily budget alerts  
# Quality:   Thumbs up/down rate, LLM-as-judge score
# Errors:    Rate limit hits, timeout rate, error rate
# Hallucination: % responses flagged by faithfulness check
```
