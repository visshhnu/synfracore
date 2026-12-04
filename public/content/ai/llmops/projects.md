# LLMOps — Portfolio Projects

Build these to show employers you can operate an LLM feature in production, not just build one — prompt versioning, eval gates, tracing, and incident response are exactly what separates a demo from something a team would trust in production.

## Project 1: Prompt Registry With Eval-Gated Promotion

**Level:** Beginner | **Time:** 2 days

A versioned prompt store where a new prompt version can only become "active" after passing a golden-set eval gate — demonstrating prompt versioning and eval-gated deployment together as one working system.

```python
import sqlite3, json
from datetime import datetime

class PromptRegistry:
    def __init__(self, db_path: str = "prompts.db"):
        self.conn = sqlite3.connect(db_path)
        self.conn.execute("""CREATE TABLE IF NOT EXISTS prompts (
            id INTEGER PRIMARY KEY, name TEXT, version TEXT, template TEXT,
            eval_pass_rate REAL, is_active BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""")
        self.conn.commit()

    def propose(self, name: str, version: str, template: str, golden_set: list[dict],
                run_fn, min_pass_rate: float = 0.9) -> bool:
        results = [run_fn(template, case["input"]) == case["expected"] for case in golden_set]
        pass_rate = sum(results) / len(results)
        self.conn.execute(
            "INSERT INTO prompts (name, version, template, eval_pass_rate) VALUES (?,?,?,?)",
            (name, version, template, pass_rate))
        self.conn.commit()
        if pass_rate >= min_pass_rate:
            self.activate(name, version)
            return True
        return False

    def activate(self, name: str, version: str):
        self.conn.execute("UPDATE prompts SET is_active=0 WHERE name=?", (name,))
        self.conn.execute("UPDATE prompts SET is_active=1 WHERE name=? AND version=?", (name, version))
        self.conn.commit()
```

### Steps
1. Build the registry above (or extend it) against a real golden set of 20+ cases for one real task.
2. Propose a new prompt version that's deliberately worse and confirm it's rejected (stays inactive).
3. Propose a genuinely improved version and confirm it activates automatically.
4. Add a rollback command that reactivates a previous version by name/version.

### Acceptance Checks
- [ ] A prompt version that fails the eval gate never becomes active, demonstrated with a real failing case.
- [ ] A prompt version that passes activates automatically, with the pass rate recorded.
- [ ] Rolling back to a previous version works and is demonstrated.
- [ ] Every version's eval pass rate is queryable after the fact, not just at proposal time.

---

## Project 2: Traced RAG Pipeline With a Cost/Latency Dashboard

**Level:** Intermediate | **Time:** 3 days

A RAG pipeline with per-span tracing (retrieval, generation) and a small dashboard (even a CLI report) showing latency, token usage, and cost broken down by span and by day.

### Steps
1. Build or reuse a RAG pipeline, instrumenting each stage (retrieval, generation) as its own traced span with duration, token usage, and cost recorded.
2. Store span records somewhere queryable (SQLite is enough).
3. Build a report (CLI output or a simple page) showing p50/p95 latency per span, daily cost total, and cost broken down by span type.
4. Deliberately introduce a slow step (an artificial delay in retrieval) and confirm the report identifies which span got slower.

### Acceptance Checks
- [ ] Every request's trace shows per-span latency, not just end-to-end latency.
- [ ] Cost is computed from actual token usage, never a hard-coded price.
- [ ] The report can answer "which span is the slowest" and "what did we spend yesterday" from real recorded data.
- [ ] An artificially introduced slowdown in one span is correctly identified by the report.

---

## Project 3: Incident-Ready Deployment Pipeline (Shadow → Canary → Rollback)

**Level:** Advanced | **Time:** 4 days

A deployment pipeline for a prompt/model change that runs it in shadow mode first, then promotes to a small canary percentage, with an automatic rollback path and a written incident runbook for when something goes wrong.

```python
import random

class StagedRollout:
    def __init__(self, live_version, candidate_version):
        self.live = live_version
        self.candidate = candidate_version
        self.stage = "shadow"  # shadow -> canary -> full -> (rolled_back)
        self.canary_pct = 0.05

    def handle_request(self, request: dict) -> dict:
        live_result = self.live(request)
        if self.stage == "shadow":
            self.candidate(request)  # run but never return to the user
            return live_result
        if self.stage == "canary" and random.random() < self.canary_pct:
            return self.candidate(request)
        if self.stage == "full":
            return self.candidate(request)
        return live_result

    def rollback(self):
        self.stage = "shadow"
```

### Steps
1. Build the staged-rollout wrapper above around a real (or simulated) prompt/model call.
2. Run a shadow stage, logging candidate outputs for comparison against the live version on identical real inputs.
3. Promote to canary at a small percentage, monitor an outcome metric, then promote to full.
4. Write an incident runbook: what symptoms indicate what likely cause, and what the immediate rollback step is — then demonstrate a deliberate rollback.

### Acceptance Checks
- [ ] Shadow mode never shows candidate output to a real request, demonstrated by inspecting what's returned.
- [ ] Canary mode routes only the configured percentage to the candidate, measured over enough requests to confirm the ratio.
- [ ] A rollback actually reverts active traffic to the live version, demonstrated working.
- [ ] A written incident runbook exists covering at least 3 symptom categories (cost spike, latency spike, quality complaints) with a likely cause and immediate action for each.

---

## Portfolio Checklist
- [ ] At least 2 of the 3 projects completed with real, measured results
- [ ] Every project's README explains what operational gap it closes and why that gap matters
- [ ] At least one project demonstrates a deliberate failure being caught (a bad prompt rejected, a slowdown identified, a rollback triggered)
- [ ] No hard-coded secrets, model ids, or prices anywhere in the code
