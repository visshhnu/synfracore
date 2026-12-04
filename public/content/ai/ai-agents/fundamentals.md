# AI Agents — Fundamentals

## What is an Agent

**One-line idea:** An agent is an LLM wrapped in a loop, given tools to act with and memory to track where it is — not a different kind of model, just a different way of using one.

**Everyday comparison:** A plain LLM call is like asking someone a trivia question over a phone call they can't put down — they answer from memory alone, right now, with whatever they already know. An agent is the same person allowed to put you on hold, actually go check something, and call back with a real answer — the loop (hold, check, call back) and the tools (what they can check) are what turn a one-shot answer into an agent.

```
Agent = LLM + Tools + Memory + Reasoning loop

LLM alone: Input → Output (one shot)
Agent:     Input → Plan → Tool call → Observe → Plan → Tool call → ... → Output

ReAct pattern (Reasoning + Acting):
  Thought: I need to check current stock price
  Action:  search_web("AAPL stock price today")
  Observation: Apple (AAPL): $185.92 (+1.2%)
  Thought: Now I have the price, I can answer
  Output: Apple's current stock price is $185.92
```

## When NOT to Use an Agent

**One-line idea:** If the steps to solve a task are always the same, in the same order, a fixed workflow is simpler, cheaper, faster, and far easier to debug than an agent.

**Everyday comparison:** You don't hire a consultant to walk you through brushing your teeth — some tasks have one obvious, unchanging sequence of steps, and building a flexible decision-maker to handle them is solving a problem that doesn't exist. An agent earns its complexity when the right next step genuinely depends on what happened in the previous step, not before.

:::simple
**One-line idea:** The real question isn't "could this be an agent" — it's "does the next step actually depend on what the last step found out."

| Situation | Better fit |
|---|---|
| Steps are always the same, in the same order | A fixed script/workflow |
| The right next action depends on what a previous step discovered | An agent |
| A human already knows exactly what API calls to make, in what order | A fixed workflow |
| The system needs to decide WHICH tool to use based on the situation | An agent |

**Try it in 2 minutes:** A task always does: fetch an order, check its status, and send one of three fixed email templates based on that status. Does this need an agent?

**Answer:** No — the logic is a fixed if/elif/else, known in advance, with no step genuinely depending on open-ended reasoning. A plain script is simpler, cheaper, and won't occasionally misread the order status the way a model theoretically could.

**Common mistake + fix:** Reaching for an agent framework because it feels more modern. Fix: a fixed workflow is easier to test, debug, and reason about — only add the complexity of a reasoning loop when the task actually requires deciding, not just executing known steps.

**Memory line:** Known steps, known order → workflow. Steps that depend on what you just found out → agent.
:::

## Tool / Function Calling: Schemas, Validation, Retries

**One-line idea:** A tool definition is a contract — it tells the model exactly what inputs are valid, and the agent code still has to check that the model actually followed that contract before running anything.

**Everyday comparison:** Giving someone a form to fill out with clearly labeled fields (name, date, amount) is the schema. Still checking that "date" is actually a real date before processing the form, rather than trusting it blindly, is validation. Models are good at filling out the form correctly most of the time — "most of the time" is exactly why validation still matters.

## Tool Use with Claude

```python
import os
import subprocess
from anthropic import Anthropic

client = Anthropic()
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs

# Read-only diagnostics run immediately. systemctl can change service state,
# so it's allowed but still gated behind the approval check in execute_tool.
ALLOWED_READONLY = {"df", "du", "ls", "cat", "ps", "free"}
ALLOWED_RISKY = {"systemctl"}

# Define tools — note there is no free-form "shell command" field. The model
# picks one allow-listed command name and passes arguments as a list, never
# as a single string the shell would have to parse.
tools = [
    {
        "name": "run_command",
        "description": "Run one allow-listed diagnostic command (df, du, ls, cat, ps, free, systemctl).",
        "input_schema": {
            "type": "object",
            "properties": {
                "command": {"type": "string", "enum": sorted(ALLOWED_READONLY | ALLOWED_RISKY)},
                "args": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "Arguments, each its own list item — never a shell string"
                }
            },
            "required": ["command"]
        }
    },
    {
        "name": "read_file",
        "description": "Read contents of a file",
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Absolute file path"}
            },
            "required": ["path"]
        }
    }
]

# Tool execution
def execute_tool(name: str, inputs: dict, approve_risky: bool = False) -> str:
    if name == "run_command":
        command = inputs["command"]
        args = inputs.get("args", [])
        if command in ALLOWED_RISKY and not approve_risky:
            return f"APPROVAL NEEDED before running: {command} {' '.join(args)}"
        if command not in ALLOWED_READONLY and command not in ALLOWED_RISKY:
            return f"BLOCKED: '{command}' is not on the allow-list."
        result = subprocess.run(
            [command, *args], shell=False,
            capture_output=True, text=True, timeout=30
        )
        return result.stdout + result.stderr
    elif name == "read_file":
        try:
            return open(inputs["path"]).read()
        except Exception as e:
            return f"Error: {e}"
    return f"Unknown tool: {name}"

# Agentic loop
def run_agent(user_message: str) -> str:
    messages = [{"role": "user", "content": user_message}]

    while True:
        response = client.messages.create(
            model=MODEL,
            max_tokens=4096,
            tools=tools,
            messages=messages
        )

        # Append assistant response
        messages.append({"role": "assistant", "content": response.content})

        # Check if done
        if response.stop_reason == "end_turn":
            return next(b.text for b in response.content if hasattr(b, 'text'))

        # Execute tool calls
        if response.stop_reason == "tool_use":
            tool_results = []
            for block in response.content:
                if block.type == "tool_use":
                    result = execute_tool(block.name, block.input)
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": result
                    })

            messages.append({"role": "user", "content": tool_results})

# Example usage
answer = run_agent("Check disk usage and tell me if any partitions are above 80%")
print(answer)
```

**Common mistake + fix:** Passing a model-supplied string straight into `subprocess.run(..., shell=True)` — a model that gets tricked (or just goes wrong) into producing something like `df -h; rm -rf /` has the shell execute all of it, semicolons and all. Fix: never run model-supplied text through a shell. Restrict the tool to an allow-list of command names, pass arguments as a list (never a single string), and run with `shell=False` so there's no shell to inject into in the first place.

Notice this loop has no `max_iterations` limit — intentionally left out here to keep the example minimal, but a real agent always needs one (see the earlier `run_agent` example on Overview, which uses `max_turns`). Without a limit, a model that keeps deciding "I need one more piece of information" has no forced exit, and can loop indefinitely, burning API calls the whole time.

**Common mistake + fix:** Trusting that a tool's `input_schema` alone guarantees valid input — a model can still pass a syntactically-valid-but-wrong value (a negative timeout, a path outside an allowed directory). Fix: validate tool inputs in your own code before executing anything, the same way you'd validate any other untrusted input reaching your backend.

:::simple
**One-line idea:** Retries need to be safe to repeat — a tool call that isn't idempotent can cause real damage if it accidentally runs twice.

**Everyday comparison:** Pressing a crosswalk button twice does nothing extra — pressing it once already registered the request (idempotent). Submitting a payment form twice can charge a customer twice, unless the system is specifically built to recognize "this exact payment was already processed" (also needs to be idempotent, but isn't by default).

| Tool action | Safe to retry blindly? |
|---|---|
| Read a file | Yes — reading twice changes nothing |
| Check disk usage | Yes — read-only |
| Send an email | No — a naive retry sends it twice |
| Charge a payment | No — needs an idempotency key to be retry-safe |

**Common mistake + fix:** Automatically retrying every failed tool call the same way. Fix: only auto-retry actions that are naturally idempotent (reads, status checks); for anything with a side effect, either make it idempotent on purpose (an idempotency key, a "has this already happened" check) or require human confirmation before retrying.

**Memory line:** Safe to retry blindly = read-only or naturally idempotent. Everything else needs its own safety net before you automate retries.
:::

## Memory Types

**One-line idea:** "Memory" for an agent just means: what information survives past the current message, and where it's actually stored.

**Everyday comparison:** In-context memory is like keeping notes on your own desk during one meeting — available instantly, but gone once the meeting (conversation) ends. External memory is like writing those notes into a shared notebook that's still there next time, even in a completely new meeting.

```python
# 1. In-context memory — conversation history in the prompt
messages = []  # Grows with each turn

# 2. External memory — store and retrieve from database
import json

class AgentMemory:
    def __init__(self, storage_path="memory.json"):
        self.path = storage_path
        try:
            self.memories = json.load(open(storage_path))
        except:
            self.memories = []

    def save(self, content: str, metadata: dict = {}):
        self.memories.append({"content": content, "meta": metadata})
        json.dump(self.memories, open(self.path, 'w'))

    def recall(self, query: str, limit: int = 3) -> list[str]:
        # Simple keyword search (use embeddings for semantic search)
        query_words = set(query.lower().split())
        scored = []
        for mem in self.memories:
            mem_words = set(mem["content"].lower().split())
            score = len(query_words & mem_words)
            if score > 0:
                scored.append((score, mem["content"]))
        scored.sort(reverse=True)
        return [content for _, content in scored[:limit]]

# 3. Episodic memory — store task outcomes
# "When I ran kubectl apply last time, I forgot to --dry-run first. Always dry-run first."
```

## Multi-Agent Systems

```python
# Orchestrator pattern — one agent delegates to specialists
orchestrator_prompt = """You are an orchestrator. For each task:
1. Break it into subtasks
2. Assign to the right specialist agent:
   - 'researcher': For gathering information
   - 'coder': For writing/debugging code
   - 'writer': For documentation and reports
Return JSON: {"subtasks": [{"agent": "...", "task": "..."}]}"""

# Specialist agents each have focused tools and system prompts
researcher_tools = [web_search, read_url]
coder_tools = [run_code, read_file, write_file]
writer_tools = [read_file, write_file]
```

**Common mistake + fix:** Giving every specialist agent every tool, "just in case." Fix: give each specialist only the tools its job actually needs — a writer agent with `run_code` access is a bigger blast radius than it needs to be, for no benefit. This is the same least-privilege idea used for human access control, applied to agents.

**Memory line:** An agent is an LLM plus a loop, tools, and memory. Give it only the tools its job needs, validate what it sends those tools, and never retry a non-idempotent action blindly.
