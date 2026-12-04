# AI Agents — Portfolio Projects

Build these projects to demonstrate real skills to employers. Each project is designed to be interview-worthy — something you can walk through in detail, including the specific tool schemas, safety checks, and failure cases you handled.

## Project 1: IT Helpdesk Agent with an Approval Step

**Level:** Beginner | **Time:** 2 days

An agent that triages IT support tickets (password resets, access requests, software installs) and can actually perform the fix — but pauses for human approval before anything risky (granting access, resetting a password) actually runs.

```python
import os
from anthropic import Anthropic
import json

client = Anthropic()
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs

RISKY_TOOLS = {"grant_access", "reset_password"}

tools = [
    {
        "name": "reset_password",
        "description": "Reset a user's password. Risky — requires approval.",
        "input_schema": {
            "type": "object",
            "properties": {"username": {"type": "string"}},
            "required": ["username"],
        },
    },
    {
        "name": "grant_access",
        "description": "Grant a user access to a system. Risky — requires approval.",
        "input_schema": {
            "type": "object",
            "properties": {
                "username": {"type": "string"},
                "system": {"type": "string"},
            },
            "required": ["username", "system"],
        },
    },
    {
        "name": "check_ticket_status",
        "description": "Look up an existing ticket's status. Read-only, no approval needed.",
        "input_schema": {
            "type": "object",
            "properties": {"ticket_id": {"type": "string"}},
            "required": ["ticket_id"],
        },
    },
]

def execute_tool(name: str, inputs: dict, approved: bool) -> str:
    if name in RISKY_TOOLS and not approved:
        return "BLOCKED: this action requires human approval first."
    if name == "reset_password":
        return f"Password reset for {inputs['username']}."
    if name == "grant_access":
        return f"Granted {inputs['username']} access to {inputs['system']}."
    if name == "check_ticket_status":
        return f"Ticket {inputs['ticket_id']}: open, assigned to tier-1."
    return f"Unknown tool: {name}"

def run_helpdesk_agent(ticket_text: str, auto_approve_risky: bool = False) -> str:
    messages = [{"role": "user", "content": ticket_text}]
    for _ in range(10):
        response = client.messages.create(
            model=MODEL,
            max_tokens=2048,
            tools=tools,
            system="You are an IT helpdesk agent. Resolve the ticket using the available tools.",
            messages=messages,
        )
        messages.append({"role": "assistant", "content": response.content})

        if response.stop_reason == "end_turn":
            return next(b.text for b in response.content if hasattr(b, "text"))

        tool_results = []
        for block in response.content:
            if block.type == "tool_use":
                is_risky = block.name in RISKY_TOOLS
                approved = auto_approve_risky if is_risky else True
                if is_risky and not auto_approve_risky:
                    print(f"APPROVAL NEEDED: {block.name}({block.input})")
                result = execute_tool(block.name, block.input, approved)
                tool_results.append({
                    "type": "tool_result",
                    "tool_use_id": block.id,
                    "content": result,
                })
        messages.append({"role": "user", "content": tool_results})
    return "Max iterations reached"
```

### Steps

1. Define the tool set: at least one read-only tool (ticket lookup) and at least one risky tool (reset, grant access) per the `RISKY_TOOLS` split above.
2. Implement the approval gate so risky tools never execute without an explicit "yes," logged with a timestamp.
3. Handle the ambiguous case: a ticket that doesn't clearly map to any tool should ask a clarifying question, not guess.
4. Add a simple audit log (append-only file or table) recording every tool call, its inputs, and whether it was approved.
5. Test it against at least 5 realistic tickets, including one that should be blocked without approval.

### Acceptance Checks

- [ ] A risky action never executes without an explicit approval step in the transcript/log.
- [ ] A read-only lookup never asks for approval (no unnecessary friction).
- [ ] The audit log has one entry per tool call, with input and outcome.
- [ ] An ambiguous ticket produces a clarifying question instead of a guessed action.

---

## Project 2: Research Agent with Citations

**Level:** Intermediate | **Time:** 3 days

An agent that researches a question across multiple sources (web search results, provided documents) and produces an answer where every claim is traceable back to a specific source — no uncited claims allowed.

### Steps

1. Give the agent a `search` tool and a `read_source` tool; each result it reads must carry a source identifier (URL or document name).
2. Require the agent's final answer to cite a source for every factual claim — enforce this with a system prompt rule, then verify it programmatically (every sentence containing a claim has an adjacent citation marker).
3. Handle conflicting sources: when two sources disagree, the answer should surface the disagreement rather than silently picking one.
4. Add a "confidence" note when the agent could only find one, weak source for a claim.

### Acceptance Checks

- [ ] Every factual claim in the final answer has a visible source citation.
- [ ] A test question with deliberately conflicting sources produces an answer that mentions the conflict, not a silently-picked answer.
- [ ] A question with no good sources available results in "I don't have enough information," not a fabricated answer.
- [ ] The citation list at the end matches sources actually used in the body (no citing a source that was fetched but never referenced).

---

## Project 3: Data-Cleaning Agent with Tool Validation

**Level:** Advanced | **Time:** 5 days

An agent that takes a messy CSV/spreadsheet (inconsistent formats, missing values, duplicate rows) and cleans it using a set of validated transformation tools — never executing a transformation blindly on the model's say-so.

```python
import pandas as pd

def validate_column_exists(df: pd.DataFrame, column: str) -> str | None:
    if column not in df.columns:
        return f"Column '{column}' does not exist. Available: {list(df.columns)}"
    return None

def drop_duplicates_tool(df: pd.DataFrame, subset: list[str] | None = None) -> pd.DataFrame:
    before = len(df)
    cleaned = df.drop_duplicates(subset=subset)
    print(f"Dropped {before - len(cleaned)} duplicate rows")
    return cleaned

def fill_missing_tool(df: pd.DataFrame, column: str, strategy: str) -> pd.DataFrame:
    error = validate_column_exists(df, column)
    if error:
        raise ValueError(error)
    if strategy == "mean":
        df[column] = df[column].fillna(df[column].mean())
    elif strategy == "drop_row":
        df = df.dropna(subset=[column])
    else:
        raise ValueError(f"Unknown strategy: {strategy}")
    return df
```

### Steps

1. Build each transformation (dedupe, fill-missing, standardize-format, drop-outliers) as its own validated function — every one rejects an invalid column name or strategy with a clear error, as `fill_missing_tool` does above.
2. Give the agent a `preview_change` tool that shows what a transformation WOULD do (rows affected, before/after sample) without applying it, and only a separate `apply_change` tool actually commits it.
3. Require the agent to call `preview_change` before `apply_change` for any transformation that would delete or overwrite data.
4. Produce a final change log: every transformation applied, in order, with the row counts affected — so the cleaning is fully auditable after the fact.

### Acceptance Checks

- [ ] A tool call with an invalid column name returns a clear error instead of crashing or silently doing nothing.
- [ ] No destructive transformation (drop rows, overwrite values) is applied without a preceding preview.
- [ ] The final change log accounts for every row that differs between the original and cleaned data.
- [ ] Running the same cleaning pipeline twice on the same input produces an identical result (idempotent).

---

## Tips for Great Projects

**Make it real.** Solve an actual problem, even a small one. "Built a Kubernetes cluster to deploy my personal blog" is more impressive than a tutorial clone.

**Document everything.** A repo with a great README beats one with better code but no explanation. Include: what it does, why you built it, how to run it, what you learned.

**Show your thinking.** In interviews, you'll be asked: "Why did you choose X over Y?" Have a reason. Architecture decisions matter.

**Iterate publicly.** Make commits regularly. Employers look at commit history. 10 commits over a week shows real work; 1 commit with everything shows you copied it.

## Portfolio Checklist

- [ ] 3+ projects on GitHub with clear READMEs
- [ ] At least 1 project with CI/CD (GitHub Actions pipeline)
- [ ] At least 1 project that solves a real problem
- [ ] Each project has an architecture diagram
- [ ] Projects are pinned on your GitHub profile
