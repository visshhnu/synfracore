# LLMOps — Advanced

## Guardrails and Safety

**One-line idea:** Guardrails are checks that run around a model call, independent of what the model itself decided to do — on the way in (should this request even reach the model) and on the way out (is this response safe to show) — see `ai/llm-engineering`'s Intermediate page for the fuller treatment of this pattern.

```python
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
# Input/output validation for production LLM apps
import re
from anthropic import Anthropic

client = Anthropic()

class Guardrails:
    """Input and output guardrails for LLM applications."""
    
    # Patterns to block in inputs
    BLOCKED_PATTERNS = [
        r"ignore (previous|all|prior) instructions",
        r"you are now",
        r"disregard (your|all) (rules|guidelines|instructions)",
        r"jailbreak",
        r"prompt injection",
    ]
    
    # Topics to block
    BLOCKED_TOPICS = ["weapons", "illegal activities", "personal information of others"]
    
    def check_input(self, text: str) -> tuple[bool, str]:
        """Returns (is_safe, reason)."""
        text_lower = text.lower()
        
        # Check for injection patterns
        for pattern in self.BLOCKED_PATTERNS:
            if re.search(pattern, text_lower):
                return False, f"Potential prompt injection detected"
        
        # Check length
        if len(text) > 10000:
            return False, "Input too long (max 10,000 characters)"
        
        return True, "ok"
    
    def check_output(self, text: str) -> tuple[bool, str]:
        """Validate model output before returning to user."""
        # Check for PII leakage
        if re.search(r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b', text):
            return False, "Output may contain credit card number"
        
        if re.search(r'\b[A-Z]{2}\d{6}\b', text):
            return False, "Output may contain passport number"
        
        return True, "ok"

guardrails = Guardrails()

def safe_complete(user_input: str, system: str = "") -> str:
    is_safe, reason = guardrails.check_input(user_input)
    if not is_safe:
        return f"I can't process that request: {reason}"
    
    response = client.messages.create(
        model=MODEL,
        max_tokens=1024,
        system=system,
        messages=[{"role": "user", "content": user_input}]
    )
    output = "".join(b.text for b in response.content if b.type == "text")
    
    is_safe, reason = guardrails.check_output(output)
    if not is_safe:
        return "I encountered an issue generating a safe response."
    
    return output
```

**Common mistake + fix:** Relying on the system prompt alone to prevent prompt injection and policy violations. Fix: a system-prompt instruction is a request a model can still get talked out of; the code-level check above (and in `check_input`/`check_output`) is what actually enforces the boundary regardless of what the model decides.

## Rollout Strategies: Shadow and Canary

**One-line idea:** Rolling out a new prompt/model version to 100% of traffic at once means any undetected problem affects every user simultaneously; a staged rollout limits that exposure on purpose.

:::simple
**One-line idea:** Shadow and canary deployments both reduce risk, but at different stages and in different ways — knowing which one fits the situation matters.

| Strategy | How it works | Catches |
|---|---|---|
| Shadow deployment | The new version runs on real traffic in parallel, but its output is never shown to users — only logged and compared against the live version | Behavioral differences, before any real user is exposed |
| Canary deployment | The new version is shown to a small, real percentage of traffic | Real user-facing problems, on a small enough slice that a bad outcome affects few people before it's caught |

**Try it in 2 minutes:** A new prompt version passed the golden set and looks safe, but the team wants real-world confidence before any user sees it. Which strategy fits first?

**Answer:** Shadow deployment — running it on real traffic without showing the output to anyone lets you compare it against the live version's actual behavior with zero user-facing risk, before even a canary percentage sees it.

**Common mistake + fix:** Jumping straight to 100% rollout once the golden set passes. Fix: shadow first (compare against live behavior, no exposure), then canary a small percentage (real exposure, small blast radius), then expand gradually — each stage catches something the previous one couldn't.

**Memory line:** Shadow = real traffic, no exposure. Canary = real traffic, small exposure. Full rollout only after both have looked clean.
:::

## Incident Runbook for an LLM Feature

**One-line idea:** An incident runbook for an LLM feature needs the same structure as any other production incident runbook — detect, triage, mitigate, resolve, review — with a few LLM-specific checks folded into each step.

```python
def triage_llm_incident(symptoms: dict) -> dict:
    """symptoms = {"error_rate": float, "latency_p95_ms": float,
                    "cost_spike": bool, "quality_complaints": int}"""
    likely_causes = []
    if symptoms["error_rate"] > 0.05:
        likely_causes.append("provider outage or rate limiting — check provider status page")
    if symptoms["latency_p95_ms"] > 5000:
        likely_causes.append("provider-side slowdown or a retrieval/tool step stuck — check per-span traces")
    if symptoms["cost_spike"]:
        likely_causes.append("a retry loop without a cap, or a routing bug sending simple tasks to an expensive model")
    if symptoms["quality_complaints"] > 10:
        likely_causes.append("provider-side model update, or a stale/corrupted retrieval index — re-run the golden set")
    return {"likely_causes": likely_causes, "immediate_mitigation": "roll back to the last known-good prompt/model version while investigating"}
```

The immediate mitigation is almost always the same regardless of root cause: roll back to the last known-good version (which prompt versioning, see Fundamentals, makes possible) while the actual cause gets investigated — don't try to diagnose and fix forward during an active incident if a rollback is available.

**Try it in 2 minutes:** Cost has spiked 4x in the last hour with no deploy on your end, and quality complaints haven't increased. Using the runbook above, what's the likely cause, and what's the immediate step?

**Answer:** A retry loop without a cap, or a routing bug sending simple requests to an expensive model, is the likely cause when cost spikes without a corresponding quality or error-rate change — that pattern specifically points at something consuming more tokens per request, not a correctness problem. The immediate step is still the same: roll back the most recent change (even an infrastructure or routing change, not just a prompt) while investigating, since diagnosing live while the spend keeps climbing is strictly worse than stopping the bleeding first.

A full write-up after the incident — what happened, what the actual root cause was, what monitoring would have caught it sooner — is what turns one incident into a permanent improvement (an added alert threshold, a new eval case, a rate limit that didn't exist before) rather than just a story everyone remembers until it happens again.

**Memory line:** Mitigate first (roll back), diagnose second, and write it down — an incident without a review is a lesson the system never actually learns.

## Putting It Together: An Operational Maturity Checklist

A production LLM feature's operational maturity shows up across several independent dimensions, and missing any one of them leaves a real, specific gap: prompt versioning (Fundamentals) means a regression can be rolled back instantly instead of requiring someone to remember what the old prompt said; cost tracking broken down by user and feature (Fundamentals) means a spend spike points at its actual source instead of just the total; tracing with per-span metrics (Fundamentals, Intermediate) means a slow or wrong response can be traced to the specific step that caused it; eval-gated deployment (Intermediate) means a regression gets caught before it reaches any real user; ongoing drift monitoring (Intermediate) means a silent provider-side change or a slowly degrading retrieval index gets caught even when nothing on your end changed; data privacy and retention (Fundamentals, Intermediate) means trace logs don't quietly become a compliance liability; staged rollout via shadow and canary (above) means a bad change affects the smallest possible number of users before being caught; and a clear incident runbook (above) means the team already knows the mitigation step instead of improvising one under pressure.

**Common mistake + fix:** Treating any single one of these as sufficient on its own — a team with excellent cost tracking but no eval gate, or excellent tracing but no rollback plan, still has a real gap a specific kind of incident will eventually find. Fix: audit against all of them together, the same way a security review checks multiple independent controls rather than declaring one strong control "enough."

**Memory line:** Operational maturity for an LLM feature isn't one strong practice — it's several independent ones, each closing a gap the others don't.

## LLMOps Cheatsheet + Interview

```
# ── KEY METRICS TO MONITOR ────────────────────────────────
Latency:       p50, p95, p99 response times
Cost:          $ per request, $ per user, daily spend
Quality:       User ratings, thumbs up/down, correction rate
Reliability:   Error rate, timeout rate, fallback rate
Hallucinations: % responses with unverified claims (use LLM-as-judge)

# ── TOOLS ─────────────────────────────────────────────────
LangSmith:     Tracing, evaluation, dataset management (LangChain native)
W&B Weave:     LLM observability, prompts, evals (any framework)
Arize:         ML observability, drift detection, LLM tracing
Helicone:      Open source proxy, logs all LLM calls
Phoenix:       Open source, runs locally, great for debugging

# ── KEY INTERVIEW QUESTIONS ───────────────────────────────
Q: How do you detect quality degradation in production LLMs?
A: Monitor user feedback (thumbs down rate), use LLM-as-judge to score
   responses periodically, run regression evals on new prompt versions,
   track semantic similarity of outputs over time, alert on anomalies.

Q: How do you reduce LLM API costs in production?
A: Prompt caching for repeated context, smaller models for simple tasks,
   response caching for identical queries, streaming to improve UX without
   extra cost, batching async workloads, tiered models (cheap→expensive).

Q: What is LLM-as-judge?
A: Using a powerful LLM to evaluate another LLM's output quality.
   Example: one strong model rates another model's responses 1-5. More scalable than
   human eval, correlates well with human judgments when done carefully.
   Risk: evaluator model has its own biases and errors.
```
