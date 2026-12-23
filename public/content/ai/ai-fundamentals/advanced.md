# AI Fundamentals — Advanced

## Evaluations (Evals)

```python
# Evals = automated tests for LLM outputs
# Critical for: catching regressions when you change prompts or models

import os
import anthropic
from dataclasses import dataclass
import json

MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs

@dataclass
class EvalCase:
    input: str
    expected_keywords: list[str]
    expected_format: str = None
    min_score: float = 0.8

def run_evals(test_cases: list[EvalCase], model: str = MODEL):
    client = anthropic.Anthropic()
    results = []

    for case in test_cases:
        response = client.messages.create(
            model=model,
            max_tokens=1024,
            messages=[{"role": "user", "content": case.input}]
        )
        output = "".join(b.text for b in response.content if b.type == "text")

        # Check keyword presence
        keyword_score = sum(
            1 for kw in case.expected_keywords if kw.lower() in output.lower()
        ) / len(case.expected_keywords)

        # Check format if specified
        format_ok = True
        if case.expected_format == "json":
            try:
                json.loads(output)
            except:
                format_ok = False

        passed = keyword_score >= case.min_score and format_ok

        results.append({
            "input": case.input[:50],
            "passed": passed,
            "keyword_score": keyword_score,
        })

    pass_rate = sum(1 for r in results if r["passed"]) / len(results)
    print(f"Pass rate: {pass_rate:.0%} ({sum(1 for r in results if r['passed'])}/{len(results)})")
    return results

# Define test suite
test_cases = [
    EvalCase(
        input="What is Docker?",
        expected_keywords=["container", "image", "isolation"],
    ),
    EvalCase(
        input="Extract name and age from: Alice is 30 years old",
        expected_keywords=["Alice", "30"],
        expected_format="json",
    ),
]
run_evals(test_cases)
```

## Building Production AI Systems

```python
# Production patterns: retry, fallback, circuit breaker

import os
import json
import anthropic
import time
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
# A fallback chain of models, most to least preferred — set via env/config,
# not hard-coded, since model names and availability change over time.
FALLBACK_MODELS = json.loads(os.environ.get("LLM_FALLBACK_MODELS_JSON", f'["{MODEL}"]'))

client = anthropic.Anthropic()

@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=4, max=10),
    retry=retry_if_exception_type((anthropic.RateLimitError, anthropic.APIConnectionError))
)
def call_claude_with_retry(messages: list, model: str = MODEL) -> str:
    response = client.messages.create(
        model=model,
        max_tokens=1024,
        messages=messages
    )
    return "".join(b.text for b in response.content if b.type == "text")

# Model fallback chain
def call_with_fallback(messages: list) -> str:
    for model in FALLBACK_MODELS:
        try:
            return call_claude_with_retry(messages, model=model)
        except anthropic.APIStatusError as e:
            if e.status_code == 529:  # Overloaded
                continue
            raise
    raise Exception("All models unavailable")

# Cost tracking — rates change over time and by model; load them from your
# own config/env rather than hard-coding them (see your provider's current
# pricing page for today's numbers)
PRICES_PER_1M = json.loads(os.environ.get("LLM_PRICING_JSON", '{"input": 0, "output": 0}'))

class TrackedClient:
    def __init__(self):
        self.client = anthropic.Anthropic()
        self.total_input_tokens = 0
        self.total_output_tokens = 0

    def create(self, **kwargs) -> anthropic.types.Message:
        response = self.client.messages.create(**kwargs)
        self.total_input_tokens += response.usage.input_tokens
        self.total_output_tokens += response.usage.output_tokens
        return response

    @property
    def estimated_cost_usd(self) -> float:
        return (
            self.total_input_tokens * PRICES_PER_1M["input"]
            + self.total_output_tokens * PRICES_PER_1M["output"]
        ) / 1_000_000
```

## AI Fundamentals Cheatsheet

```python
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
# ── ANTHROPIC API ─────────────────────────────────────────
import anthropic
client = anthropic.Anthropic()  # ANTHROPIC_API_KEY from env

# Basic completion
r = client.messages.create(
    model=MODEL,    # see your provider's current docs for available model options
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello"}]
)
text = "".join(b.text for b in r.content if b.type == "text")
tokens_used = r.usage.input_tokens + r.usage.output_tokens

# Streaming
with client.messages.stream(
    model=MODEL, max_tokens=1024,
    messages=[{"role": "user", "content": "Write a long essay"}]
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)

# System prompt
r = client.messages.create(
    model=MODEL,
    max_tokens=1024,
    system="You are a DevOps expert. Be concise.",
    messages=[{"role": "user", "content": "Explain Helm"}]
)

# Vision (image input)
import base64
with open("diagram.png", "rb") as f:
    img_data = base64.standard_b64encode(f.read()).decode("utf-8")

r = client.messages.create(
    model=MODEL, max_tokens=1024,
    messages=[{"role": "user", "content": [
        {"type": "image", "source": {"type": "base64", "media_type": "image/png", "data": img_data}},
        {"type": "text", "text": "Describe this architecture diagram"}
    ]}]
)

# ── MODELS AND PRICING ────────────────────────────────────
# Model names, capabilities, and pricing all change over time — check
# your provider's current docs/pricing page rather than hard-coding any
# of this. As a rough rule of thumb across providers: a smaller/faster
# model costs and does less per token than a larger/slower one.

# 1 token ≈ 4 chars ≈ 0.75 words (rough estimate, varies by tokenizer)
```
