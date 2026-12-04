# AI Agents — Intermediate

## Agent Patterns: Beyond a Single Loop

**One-line idea:** ReAct (one model, one loop, reasoning and acting in turns) is the simplest agent pattern — but it isn't the only one, and the right pattern depends on how the work naturally splits up.

**Everyday comparison:** ReAct is one skilled generalist handling a task start to finish, thinking out loud as they go. The patterns below are different ways of organizing a TEAM instead of one person — sometimes a project manager assigns pieces to specialists (planner-executor), sometimes a receptionist just directs you to the right department (router), and sometimes one specialist realizes mid-task that someone else should take over (hand-off).

:::simple
**One-line idea:** Each multi-step pattern solves a different shape of problem — picking the wrong one adds complexity without solving anything.

| Pattern | How it works | Good fit for |
|---|---|---|
| ReAct | One agent, one loop: think, act, observe, repeat | Most single-domain tasks |
| Planner-executor | One model plans all the steps upfront; a separate step (or model) executes each one | Tasks where the full plan can be reasoned about before acting |
| Router | A lightweight classification step picks which specialist/tool handles the request | Triage — many possible request types, each needing a different handler |
| Multi-agent hand-off | One agent recognizes a task needs a different specialty and passes control, with context, to another agent | Tasks that genuinely span multiple domains (research, then code, then review) |

**Try it in 2 minutes:** A customer support system needs to route "billing," "technical," and "general" questions to three different handling flows. Which pattern fits best?

**Answer:** Router — this is exactly a classification-then-dispatch problem, not a multi-step reasoning problem. A router can even be a small, cheap model call, since its only job is picking a category.

**Common mistake + fix:** Building a full multi-agent hand-off system for what's really just routing. Fix: if the "specialists" never need to talk back and forth or share partial results, a router dispatching to separate handlers is simpler and cheaper than true multi-agent hand-off.

**Memory line:** ReAct = one agent looping. Planner-executor = plan first, then do. Router = pick a handler. Hand-off = pass the baton mid-task, with context.
:::

### Graph-Based Orchestration (LangGraph-style)

**One-line idea:** Instead of a single linear loop, a graph-based orchestrator models an agent's possible paths as nodes and edges — explicit states, and explicit rules for which state comes next.

A ReAct loop is really a special case of a graph with just two nodes (think, act) looping on each other. A more complex workflow — research, then draft, then review, with the possibility of looping back to research if the review fails — is naturally a graph: each stage is a node, and the conditions for moving between them are edges. Modeling it this way (the approach frameworks like LangGraph take) makes a complex agent's actual possible paths visible and testable, instead of being buried inside one large function's if/else logic.

```python
# Generic graph-based orchestration shape (illustrative, not tied to one library)
def research_node(state: dict) -> dict:
    state["findings"] = run_research(state["task"])
    return state

def draft_node(state: dict) -> dict:
    state["draft"] = write_draft(state["findings"])
    return state

def review_node(state: dict) -> dict:
    state["approved"] = review_draft(state["draft"])
    return state

def next_step(state: dict) -> str:
    if "findings" not in state:
        return "research"
    if "draft" not in state:
        return "draft"
    if not state.get("approved"):
        return "research"  # loop back — the review found a gap
    return "done"
```

**Common mistake + fix:** Building a deeply nested chain of if/else statements to handle an agent's branching logic, then struggling to explain or test it. Fix: modeling the same logic explicitly as nodes and edges (even on paper first) makes every possible path visible, which is exactly what graph-based orchestration frameworks are built to formalize.

**Memory line:** A graph makes an agent's possible paths explicit. A pile of nested if/else statements hides them.

## Context Engineering: What Actually Goes in the Window

**One-line idea:** Context engineering is deciding, on purpose, what enters the model's context window at each step — because everything that's in there costs tokens, costs latency, and competes for the model's attention, whether it's useful or not.

**Everyday comparison:** Handing someone the entire case file for a 2-minute question is worse than handing them the one relevant page — not because the file is wrong, just because they now have to find the one page themselves, every time, and might miss it. A long agent conversation has the same problem: every tool result, every past turn, stays in context by default unless something actively manages it.

:::simple
**One-line idea:** Four practical levers keep a context window from turning into a dumping ground: summarize what's done, retrieve on demand instead of pre-loading, keep state small, and drop what's no longer relevant.

| Technique | What it does |
|---|---|
| Summarization | Compress completed steps/turns into a short summary instead of keeping the full transcript |
| Retrieval as a tool | Give the agent a `search` tool instead of stuffing all possible reference material into the prompt upfront |
| Small state | Pass only the fields the next step actually needs (an ID, a status), not the entire object history |
| Pruning | Actively drop tool results once they've been used and are no longer needed |

```python
def summarize_if_long(messages: list[dict], max_messages: int = 20) -> list[dict]:
    """Replace older turns with a short summary once the transcript gets long."""
    if len(messages) <= max_messages:
        return messages

    old, recent = messages[:-max_messages], messages[-max_messages:]
    summary = summarize_turns(old)  # one model call, or a simple rule-based compressor
    return [{"role": "user", "content": f"[Earlier conversation summary]: {summary}"}] + recent
```

**Try it in 2 minutes:** An agent has just fetched a 50,000-character API response to answer one yes/no question. Should the full response go into context for the next step?

**Answer:** No — extract just the one field the next step needs (or a short summary of the response) and drop the rest. Keeping the full response around "in case it's needed later" is exactly the dumping-ground pattern this section is about.

**Common mistake + fix:** Letting every tool result accumulate in the conversation forever, "just to be safe." Fix: treat context as a budget, not a log — summarize or drop what's done being used, and retrieve detail again only if a later step actually needs it.

**Memory line:** Context engineering = treating the context window as a scarce, curated resource, not a growing transcript.
:::

## Multi-Tool Agents

**One-line idea:** A single agent with several specialized tools (not several agents) is often the simplest way to handle a task that touches multiple systems.

```python
import anthropic
import subprocess, requests, json, os

client = anthropic.Anthropic()
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs

# "find" is deliberately excluded: its -delete/-exec/-ok flags can modify
# or run arbitrary things, so it isn't actually read-only.
ALLOWED_COMMANDS = {"df", "du", "ls", "cat", "ps", "free", "grep"}

# The command name alone isn't enough — "cat" with a path outside the
# allowed directory, or any command with an unreviewed flag, is still a
# real risk even though the command itself is "safe".
ALLOWED_FLAGS = {"df": {"-h"}, "du": {"-h", "-s"}, "ps": {"aux"}, "free": {"-h"}}
PATH_COMMANDS = {"cat", "ls", "grep"}
ALLOWED_DIR = "/var/log/app"

def safe_path_within(base_dir: str, arg: str) -> str | None:
    """Resolve arg against base_dir and return the real path only if it
    stays inside base_dir — rejects '..', an absolute path outside
    base_dir, and a symlink that resolves outside it. None if it escapes."""
    base_real = os.path.realpath(base_dir)
    candidate = arg if os.path.isabs(arg) else os.path.join(base_dir, arg)
    real = os.path.realpath(candidate)
    if real == base_real or real.startswith(base_real + os.sep):
        return real
    return None

def validate_args(command: str, args: list[str]) -> str | None:
    """Return a BLOCKED message if args aren't safe to run, else None."""
    allowed_flags = ALLOWED_FLAGS.get(command, set())
    positional = []
    for arg in args:
        if arg.startswith("-"):
            if arg not in allowed_flags:
                return f"BLOCKED: flag '{arg}' is not allowed for '{command}'."
        else:
            positional.append(arg)

    if command in PATH_COMMANDS:
        # grep's first positional argument is the search pattern, not a path
        path_args = positional[1:] if command == "grep" else positional
        for arg in path_args:
            if safe_path_within(ALLOWED_DIR, arg) is None:
                return f"BLOCKED: path '{arg}' escapes {ALLOWED_DIR}."
    return None

# Define a rich tool set — note "run_diagnostic" takes an allow-listed
# command name plus a list of arguments, never a single shell string.
tools = [
    {
        "name": "run_diagnostic",
        "description": "Run one allow-listed, read-only diagnostic command (df, du, ls, cat, ps, free, grep).",
        "input_schema": {
            "type": "object",
            "properties": {
                "command": {"type": "string", "enum": sorted(ALLOWED_COMMANDS)},
                "args": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "Arguments, each its own list item — never a shell string"
                },
                "timeout": {"type": "integer", "description": "Timeout in seconds", "default": 30}
            },
            "required": ["command"]
        }
    },
    {
        "name": "read_file",
        "description": "Read contents of a file",
        "input_schema": {
            "type": "object",
            "properties": {"path": {"type": "string"}},
            "required": ["path"]
        }
    },
    {
        "name": "write_file",
        "description": "Write content to a file",
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {"type": "string"},
                "content": {"type": "string"}
            },
            "required": ["path", "content"]
        }
    },
    {
        "name": "http_request",
        "description": "Make an HTTP request to an API or webhook",
        "input_schema": {
            "type": "object",
            "properties": {
                "method": {"type": "string", "enum": ["GET", "POST", "PUT", "DELETE"]},
                "url": {"type": "string"},
                "headers": {"type": "object"},
                "body": {"type": "string"}
            },
            "required": ["method", "url"]
        }
    }
]

def execute_tool(name: str, inputs: dict, approve_risky: bool = False) -> str:
    try:
        if name == "run_diagnostic":
            command = inputs["command"]
            args = inputs.get("args", [])
            if command not in ALLOWED_COMMANDS:
                return f"BLOCKED: '{command}' is not on the allow-list."
            error = validate_args(command, args)
            if error:
                return error
            result = subprocess.run(
                [command, *args], shell=False,
                capture_output=True, text=True, timeout=inputs.get("timeout", 30)
            )
            output = result.stdout + result.stderr
            return output[:5000] if output else "(no output)"

        elif name == "read_file":
            with open(inputs["path"]) as f:
                return f.read()

        elif name == "write_file":
            # Writing is a side effect — never run without approval.
            if not approve_risky:
                return f"APPROVAL NEEDED before writing to: {inputs['path']}"
            os.makedirs(os.path.dirname(inputs["path"]) or ".", exist_ok=True)
            with open(inputs["path"], "w") as f:
                f.write(inputs["content"])
            return f"Written to {inputs['path']}"

        elif name == "http_request":
            # GET is read-only; anything that can change remote state needs approval.
            if inputs["method"] != "GET" and not approve_risky:
                return f"APPROVAL NEEDED before {inputs['method']} to: {inputs['url']}"
            r = requests.request(
                method=inputs["method"],
                url=inputs["url"],
                headers=inputs.get("headers", {}),
                data=inputs.get("body"),
                timeout=10
            )
            return f"Status: {r.status_code}\n{r.text[:2000]}"

    except Exception as e:
        return f"ERROR: {str(e)}"

def run_agent(task: str, max_iterations: int = 20) -> str:
    """Run agentic loop until task complete or max iterations."""
    messages = [{"role": "user", "content": task}]
    
    for i in range(max_iterations):
        response = client.messages.create(
            model=MODEL,
            max_tokens=4096,
            tools=tools,
            system="""You are an autonomous agent. Complete tasks by using the available tools.
Think step by step. After each tool call, evaluate if the task is complete.
When done, respond with a summary of what you accomplished.""",
            messages=messages
        )

        messages.append({"role": "assistant", "content": response.content})

        if response.stop_reason == "end_turn":
            return next(b.text for b in response.content if hasattr(b, "text"))

        if response.stop_reason == "tool_use":
            tool_results = []
            for block in response.content:
                if block.type == "tool_use":
                    result = execute_tool(block.name, block.input)
                    print(f"  [Tool: {block.name}] {result[:100]}")
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": result
                    })
            messages.append({"role": "user", "content": tool_results})

    return "Max iterations reached"

# Example: DevOps automation agent
result = run_agent("""
Check disk usage on this system. If any partition is over 80%, 
find the largest files and create a report at /tmp/disk-report.txt
""")
print(result)
```

**Common mistake + fix:** Allow-listing the command name isn't enough — `find -delete` or `cat ~/.ssh/id_rsa` are still possible. Allow-list flags and restrict paths too. Passing a model-supplied string straight into `subprocess.run(..., shell=True)` is the first mistake (a malformed or adversarial command like `df -h; rm -rf /tmp` gets executed in full, semicolons and all, because the shell parses it) — arguments as a list and `shell=False` fix that. But the command name alone still isn't the whole fix: a command on the allow-list can still accept a dangerous flag, or a path argument that walks outside the directory it's meant to be confined to, which is why `validate_args` above checks flags against a per-command allow-list and resolves every path argument before it's trusted.

## Memory Systems

**One-line idea:** Memory across sessions turns a one-off agent run into something that improves over time — the trick is deciding what's actually worth remembering, not remembering everything.

**Everyday comparison:** A new employee asking the same clarifying question every single day never gets more efficient. One who writes down "we always dry-run kubectl apply first" after the first mistake stops repeating it — that's episodic memory doing real work, and it only needs to store the lesson, not a full transcript of the day it happened.

```python
import json
from datetime import datetime
from pathlib import Path

class AgentMemory:
    """Persistent memory for agents across sessions."""
    
    def __init__(self, memory_file: str = "agent_memory.json"):
        self.path = Path(memory_file)
        self.data = json.loads(self.path.read_text()) if self.path.exists() else {
            "facts": [],
            "preferences": {},
            "past_tasks": [],
            "errors_learned": []
        }
    
    def save_fact(self, fact: str, category: str = "general"):
        self.data["facts"].append({
            "fact": fact,
            "category": category,
            "timestamp": datetime.now().isoformat()
        })
        self._persist()
    
    def remember_task(self, task: str, outcome: str, success: bool):
        self.data["past_tasks"].append({
            "task": task,
            "outcome": outcome,
            "success": success,
            "timestamp": datetime.now().isoformat()
        })
        if not success:
            self.data["errors_learned"].append({
                "task": task,
                "error": outcome,
                "timestamp": datetime.now().isoformat()
            })
        self._persist()
    
    def get_relevant_context(self, current_task: str) -> str:
        """Build context string from memory relevant to current task."""
        context_parts = []
        
        # Recent tasks
        recent = self.data["past_tasks"][-5:]
        if recent:
            context_parts.append("Recent tasks:\n" + "\n".join(
                f"- {'✓' if t['success'] else '✗'} {t['task']}: {t['outcome'][:100]}"
                for t in recent
            ))
        
        # Errors to avoid
        errors = self.data["errors_learned"][-3:]
        if errors:
            context_parts.append("Past errors to avoid:\n" + "\n".join(
                f"- {e['error'][:100]}" for e in errors
            ))
        
        return "\n\n".join(context_parts)
    
    def _persist(self):
        self.path.write_text(json.dumps(self.data, indent=2))
```

**Common mistake + fix:** Storing every tool result and every message as a "memory," so recall returns noise instead of signal. Fix: be selective — save outcomes, preferences, and lessons learned (things worth changing future behavior), not raw transcripts; a database of everything is just an unmanaged context window with extra steps.

**Memory line:** Good agent memory is curated, not complete — store what should change future behavior, not everything that happened.
