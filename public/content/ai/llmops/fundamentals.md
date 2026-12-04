# LLMOps — Fundamentals

## What LLMOps Actually Covers

**One-line idea:** LLMOps is the operational discipline around running an LLM-powered feature in production — versioning what you send the model, watching what it costs and how it performs, and having a plan for when it goes wrong — distinct from the one-time work of building the feature itself.

**Everyday comparison:** Writing a recipe once is cooking. Running a restaurant kitchen — tracking which recipe version is active, watching ingredient cost, having a plan for when a dish comes back wrong — is operations. LLMOps is the second thing, applied to an LLM feature instead of a kitchen.

:::simple
**One-line idea:** LLMOps borrows heavily from regular MLOps and DevOps, but a few things are genuinely specific to LLMs and don't map cleanly onto either.

| Concern | Why it's LLM-specific |
|---|---|
| Prompt versioning | A prompt changes behavior as much as code does, but it isn't code — it needs its own versioning discipline (see below) |
| Per-token cost | Cost scales with usage in a way a fixed-infrastructure service doesn't; it needs its own tracking, not just a server bill |
| Non-deterministic quality | The same input can produce a different output on different calls — "did this regress" needs an eval, not just a pass/fail check |
| Provider-side drift | A model provider can update a model without you changing anything, silently changing behavior underneath a stable-looking deployment |

**Memory line:** LLMOps isn't a rename of MLOps — prompt versioning, per-token cost, and provider-side drift are specific to what makes an LLM feature different from a regular deployed model.
:::

## Data Privacy and Retention, Briefly

**One-line idea:** Every prompt sent to a model API potentially contains user data, which means an LLM feature inherits the same data-handling obligations as any other system that touches that data — logging, retention limits, and deletion included.

**Common mistake + fix:** Logging full prompts and responses indefinitely "in case they're useful for debugging," without considering what's actually inside them (names, account details, health information). Fix: redact PII before logging (see `ai/llm-engineering`'s Guardrails section), set an explicit retention window, and know your provider's own data-retention and training-use policies before assuming a request simply disappears after the response comes back. This area changes often — check your specific provider's current data-usage policy page (for example, [OpenAI's](https://openai.com/enterprise-privacy/) or [Anthropic's](https://privacy.anthropic.com/)) for current terms rather than assuming past policy still applies.

## Prompt Versioning and Management

**One-line idea:** A prompt is a piece of logic that changes behavior just as much as application code does, so it needs the same discipline — a named version, a known active one, and a record of what changed between versions — instead of being edited in place with no history.

**Everyday comparison:** Editing a prompt directly in a running system with no version history is like editing production code directly on the server with no git log — it might work, but there's no way to know what the previous working version actually said if the new one causes a regression.

```python
# Track prompt versions like code — prompts change, regressions happen

class PromptRegistry:
    """Version-controlled prompt storage."""
    
    def __init__(self, db_path: str = "prompts.db"):
        import sqlite3
        self.conn = sqlite3.connect(db_path)
        self.conn.execute("""
            CREATE TABLE IF NOT EXISTS prompts (
                id INTEGER PRIMARY KEY,
                name TEXT, version TEXT, system TEXT, user_template TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                metrics TEXT, is_active BOOLEAN DEFAULT 0
            )
        """)
        self.conn.commit()
    
    def save(self, name: str, version: str, system: str, user_template: str):
        self.conn.execute(
            "INSERT INTO prompts (name, version, system, user_template) VALUES (?,?,?,?)",
            (name, version, system, user_template)
        )
        self.conn.commit()
    
    def get_active(self, name: str) -> dict:
        row = self.conn.execute(
            "SELECT * FROM prompts WHERE name=? AND is_active=1 ORDER BY created_at DESC LIMIT 1",
            (name,)
        ).fetchone()
        if row:
            return {"name": row[1], "version": row[2], "system": row[3], "template": row[4]}
        raise ValueError(f"No active prompt found for {name}")
    
    def activate(self, name: str, version: str):
        self.conn.execute("UPDATE prompts SET is_active=0 WHERE name=?", (name,))
        self.conn.execute("UPDATE prompts SET is_active=1 WHERE name=? AND version=?", (name, version))
        self.conn.commit()

registry = PromptRegistry()
registry.save("qa-bot", "v2.1", 
    system="You are a DevOps expert. Cite sources. Be concise.",
    user_template="Question: {question}\nContext: {context}"
)
```

**Common mistake + fix:** Editing a live prompt string directly in application code, with no record of what the previous version said. Fix: store every version with a timestamp (as `PromptRegistry` does above), activate explicitly rather than overwriting, and keep old versions around — they're what let you roll back instantly if a new version regresses, and what let you compare "version 2.1 scored X on the golden set" against "version 2.0 scored Y."

**Memory line:** A prompt without a version history is a regression waiting to happen with no way to diagnose it.

## Cost Tracking and Budget Controls

```python
import os, json, time
from dataclasses import dataclass, field
from collections import defaultdict

@dataclass
class UsageTracker:
    daily_budget_usd: float = 100.0
    alert_threshold: float = 0.8  # Alert at 80% of budget
    
    _usage: dict = field(default_factory=lambda: defaultdict(float))
    
    # Pricing changes over time and by provider — load current per-1M-token
    # rates from your own config/env instead of hard-coding them here; see
    # your provider's current pricing page for today's numbers.
    PRICES: dict = field(default_factory=lambda: json.loads(
        os.environ.get("LLM_PRICING_JSON", '{"default": {"input": 0, "output": 0}}')
    ))
    
    def record(self, model: str, input_tokens: int, output_tokens: int, 
               user_id: str = "default", feature: str = "default"):
        prices = self.PRICES.get(model, self.PRICES.get("default", {"input": 0, "output": 0}))
        cost = (input_tokens * prices["input"] + output_tokens * prices["output"]) / 1_000_000
        
        today = time.strftime("%Y-%m-%d")
        self._usage[f"{today}:total"] += cost
        self._usage[f"{today}:user:{user_id}"] += cost
        self._usage[f"{today}:feature:{feature}"] += cost
        
        daily_total = self._usage[f"{today}:total"]
        if daily_total > self.daily_budget_usd * self.alert_threshold:
            self._send_alert(daily_total)
        
        if daily_total > self.daily_budget_usd:
            raise Exception(f"Daily budget ${self.daily_budget_usd} exceeded. Current: ${daily_total:.2f}")
        
        return cost
    
    def get_daily_report(self) -> dict:
        today = time.strftime("%Y-%m-%d")
        return {k.replace(f"{today}:", ""): v 
                for k, v in self._usage.items() if k.startswith(today)}
    
    def _send_alert(self, amount: float):
        print(f"⚠️ Budget alert: ${amount:.2f} spent today")

tracker = UsageTracker(daily_budget_usd=50.0)
```

**Common mistake + fix:** Tracking total spend only, with no breakdown by user or feature. Fix: tag every recorded cost with who/what caused it (as `record()` does above) — a flat total tells you spend is high, but a breakdown is what tells you WHERE to actually cut it.

## Tracing and Observability, Conceptually

**One-line idea:** A trace records every step a request took through your pipeline — which function ran, what it returned, how long it took — so a bad or slow response can be traced back to the specific step that caused it, instead of just seeing the final output with no record of how it got there.

**Everyday comparison:** A flight's black box doesn't just record that the flight landed badly — it records every control input along the way, which is what actually lets investigators find the specific moment things went wrong instead of guessing from the outcome alone.

A trace is built from **spans** — one span per step (a retrieval call, a model call, a tool call), each recording its own duration, inputs, outputs, and any error, nested under a parent span for the whole request. The three metric types worth capturing on every span: **latency** (how long this step took), **token usage** (input/output tokens for any model call), and **cost** (computed from token usage, never hard-coded — see Cost Tracking above).

OpenTelemetry's GenAI semantic conventions define a standard shape for naming these spans and attributes across tools. This area changes often — check the [current OpenTelemetry GenAI documentation](https://opentelemetry.io/docs/specs/semconv/gen-ai/) for current attribute names before adopting any specific ones.

**Memory line:** A trace turns "the answer was wrong somewhere in the pipeline" into "the answer was wrong specifically at this step" — see `ai/llm-engineering`'s Advanced page for a concrete `@traceable` example.

:::simple
**One-line idea:** The three span-level metrics worth tracking on every single LLM call are latency, token usage, and cost — each catches a different kind of problem.

| Metric | What a problem here tells you |
|---|---|
| Latency | This specific step is slow — maybe a retrieval query, maybe a model call under load |
| Token usage | This step is sending more context than it needs to, or the output is longer than expected |
| Cost | Derived from token usage × current pricing — tracked over time, this catches a creeping spend problem before the bill does |

**Try it in 2 minutes:** A support bot's p95 latency doubled overnight with no code deploy. What would tracing let you check that a single "average response time" metric wouldn't?

**Answer:** Tracing lets you see WHICH span got slower — retrieval, the model call itself, or something else entirely (a network issue, a provider-side slowdown) — instead of just knowing the overall number got worse with no clue where to look.

**Common mistake + fix:** Monitoring only an aggregate latency/cost number for the whole pipeline. Fix: break it down by span, the same way a golden set's score gets broken down by category (see `ai/ai-evals`) — an aggregate number hides exactly which step regressed.

**Memory line:** One aggregate number tells you something is wrong. Per-span metrics tell you where.
:::
