# LLMOps — Intermediate

## LangSmith Tracing

**One-line idea:** Tracing records every step a request took through the pipeline — see Fundamentals' conceptual version of this — and a tool like LangSmith automates capturing it instead of writing span-tracking code by hand for every project.

```python
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
# LangSmith: observability platform for LLM apps
# pip install langsmith

# Set LANGCHAIN_API_KEY/LANGCHAIN_PROJECT in the environment before this
# runs (never hard-code a key) — tracing picks them up automatically.
os.environ["LANGCHAIN_TRACING_V2"] = "true"

# All LangChain calls now automatically traced
# View in LangSmith dashboard: latency, cost, inputs, outputs, errors

# Manual tracing for non-LangChain code
from langsmith import traceable, Client

client = Client()

@traceable(run_type="llm", name="my-claude-call")
def call_claude(prompt: str) -> str:
    response = anthropic_client.messages.create(
        model=MODEL,
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}]
    )
    return "".join(b.text for b in response.content if b.type == "text")

@traceable(run_type="retriever", name="vector-search")  
def retrieve_docs(query: str) -> list:
    return vectorstore.similarity_search(query, k=5)

@traceable(run_type="chain", name="rag-pipeline")
def rag_pipeline(question: str) -> str:
    docs = retrieve_docs(question)
    context = "\n".join(d.page_content for d in docs)
    return call_claude(f"Context: {context}\n\nQuestion: {question}")

# LangSmith auto-captures: timing, token usage, inputs, outputs, errors
```

Each `@traceable` decorator here corresponds to one span, and the nesting (`rag_pipeline` calling `retrieve_docs` and `call_claude`) is what lets the dashboard show the full request as a tree, not a flat list — exactly the span structure described conceptually in Fundamentals.

**Common mistake + fix:** Adding tracing only to the top-level pipeline function. Fix: trace each meaningful sub-step individually (retrieval, generation, any tool call) — tracing only the outer function tells you the whole request was slow, but not which inner step actually caused it.

## Eval-Gated Deployments

**Everyday comparison:** A pull request that can't merge until CI passes is a gate. A pull request someone is just supposed to remember to test before merging is a suggestion — the first one actually prevents a broken change from shipping; the second one only prevents it when nobody's in a hurry.

**One-line idea:** An eval-gated deployment runs the golden set against a new prompt/model version BEFORE it reaches real traffic, and blocks the deploy automatically if the score drops — turning "we hope this doesn't regress" into a check that actually enforces it.

```python
def deploy_if_passing(new_version_fn, golden_set: list[dict], baseline_pass_rate: float, min_pass_rate: float = 0.9) -> bool:
    results = [new_version_fn(case["input"]) == case["expected"] for case in golden_set]
    pass_rate = sum(results) / len(results)

    if pass_rate < min(baseline_pass_rate - 0.02, min_pass_rate):
        print(f"BLOCKED: new version scores {pass_rate:.1%}, below gate ({min_pass_rate:.0%} or baseline {baseline_pass_rate:.1%})")
        return False

    print(f"PASSED: new version scores {pass_rate:.1%} — safe to deploy")
    return True
```

**Common mistake + fix:** Running the eval suite manually, as a step someone remembers to do before merging. Fix: wire this exact check into the deploy pipeline itself (see `ai/ai-evals`'s CI regression-testing section) — a gate that depends on someone remembering to run it eventually gets skipped under deadline pressure, which is exactly when a regression is most likely to slip through.

**Memory line:** An eval that blocks a bad deploy automatically is a gate. An eval someone has to remember to run is a suggestion.

## Monitoring Drift and Quality in Production

**One-line idea:** A system that passed every eval at launch can still degrade afterward without a single code change — a model provider's silent update, a shifting user population, or a slowly growing document base can all cause quality to drift downward with nothing to trigger an alert unless something is actively watching for it.

:::simple
**One-line idea:** Drift shows up in different signals depending on its source — watching only one signal means missing the other kinds entirely.

| Signal | Catches |
|---|---|
| User feedback trend (thumbs down rate over time) | A gradual quality decline users are noticing |
| Output distribution shift (response length, refusal rate, sentiment) | A model behaving differently even if nobody's complained yet |
| Periodic re-run of the golden set | Whether current performance still matches the baseline it launched with |

**Try it in 2 minutes:** A support bot's thumbs-down rate has crept up 3% over two months, with no prompt or model change on your end. What's the most likely explanation, and how would you confirm it?

**Answer:** A silent provider-side model update is a common cause — confirm by re-running the golden set against the exact same prompt and checking whether the score itself has moved, which would point at the model rather than at your own traffic mix changing.

**Common mistake + fix:** Only checking for regressions right after a deploy. Fix: schedule the golden set to re-run periodically (daily/weekly) even when nothing on your end has changed — drift that isn't caused by your own deploy still needs catching.

**Memory line:** A regression caused by your own change gets caught at deploy time. Drift with no trigger on your end only gets caught by watching continuously.
:::

## Data Privacy and Retention in Practice

**One-line idea:** Every prompt and response logged for debugging or tracing is a copy of potentially sensitive data living in a second place, with its own retention and access rules — treating trace logs as exempt from the privacy rules the rest of the system follows is how a debugging tool becomes a compliance gap.

```python
import re
from datetime import datetime, timedelta

PII_PATTERNS = {"email": r"[\w.+-]+@[\w-]+\.[\w.-]+", "phone": r"\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b"}

def redact_for_logging(text: str) -> str:
    for label, pattern in PII_PATTERNS.items():
        text = re.sub(pattern, f"[REDACTED_{label.upper()}]", text)
    return text

def log_interaction(prompt: str, response: str, retention_days: int = 30) -> dict:
    return {
        "prompt": redact_for_logging(prompt),
        "response": redact_for_logging(response),
        "logged_at": datetime.utcnow().isoformat(),
        "expires_at": (datetime.utcnow() + timedelta(days=retention_days)).isoformat(),
    }
```

**Common mistake + fix:** Logging raw prompts and responses "temporarily for debugging" with no expiration, which in practice means forever. Fix: redact before logging (as above), set an explicit retention window per log entry, and run a scheduled job that actually deletes expired entries — a retention policy that isn't enforced by code is just documentation nobody follows.

**Memory line:** A trace log is still a copy of user data — it inherits the same redaction and retention obligations as the original request, not an exemption from them.

## A/B Testing Prompts

**One-line idea:** A golden-set score tells you how a prompt performs on cases you already thought of; an A/B test tells you how it performs on real traffic, which is the only way to catch a difference the golden set never anticipated.

A/B testing a prompt works the same way as A/B testing anything else: split real traffic between two (or more) variants, route deterministically so the same user consistently sees the same variant, and compare an outcome metric between groups once enough traffic has passed through each.

```python
import random
from typing import Callable

class PromptABTest:
    """A/B test different prompts in production."""
    
    def __init__(self, variants: dict[str, str], traffic_split: dict[str, float] = None):
        self.variants = variants  # {"control": "prompt v1", "treatment": "prompt v2"}
        self.traffic_split = traffic_split or {k: 1/len(variants) for k in variants}
        self.results = {k: {"calls": 0, "avg_rating": 0.0} for k in variants}
    
    def get_variant(self, user_id: str = None) -> tuple[str, str]:
        """Get variant (deterministic for same user_id)."""
        if user_id:
            # Deterministic: same user always gets same variant
            idx = hash(user_id) % 100
            cumulative = 0
            for variant, pct in self.traffic_split.items():
                cumulative += pct * 100
                if idx < cumulative:
                    return variant, self.variants[variant]
        
        # Random split
        rand = random.random()
        cumulative = 0
        for variant, pct in self.traffic_split.items():
            cumulative += pct
            if rand < cumulative:
                return variant, self.variants[variant]
    
    def record_feedback(self, variant: str, rating: float):
        """Record user feedback (1-5 stars)."""
        r = self.results[variant]
        r["avg_rating"] = (r["avg_rating"] * r["calls"] + rating) / (r["calls"] + 1)
        r["calls"] += 1
    
    def get_winner(self) -> str:
        return max(self.results, key=lambda k: self.results[k]["avg_rating"])

test = PromptABTest(variants={
    "control": "Answer the question concisely.",
    "treatment": "Answer the question with a practical example and best practices."
})
```

**Common mistake + fix:** Randomizing which variant a user sees on every single interaction. Fix: hash the user ID into a deterministic bucket (as `get_variant` does above) so the same user consistently sees the same variant — comparing a user's own before/after experience, or aggregating by user, becomes meaningless if they're randomly switching between variants mid-conversation.

**Memory line:** A/B testing complements the golden set — it doesn't replace it. The golden set catches known regressions before rollout; the A/B test catches what only shows up under real, varied traffic.
