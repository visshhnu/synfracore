# AI Agents — Cheatsheet

A single-page reference: a minimal tool-calling agent loop, an OpenAI-style equivalent, and a simple multi-agent orchestrator. See Fundamentals and Intermediate for the reasoning behind each pattern here.

```python
import os, anthropic, json, subprocess
client = anthropic.Anthropic()
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs

ALLOWED_COMMANDS = {"ls", "cat", "df", "du", "ps", "free"}  # read-only diagnostics only; no "find" — its -delete/-exec/-ok flags aren't read-only

# The command name alone isn't enough — allow-list flags per command too,
# and confine cat/ls path arguments to one directory (rejects "..",
# absolute escapes, and symlinks that resolve outside it).
ALLOWED_FLAGS = {"df": {"-h"}, "du": {"-h", "-s"}, "ps": {"aux"}, "free": {"-h"}}
PATH_COMMANDS = {"cat", "ls"}
ALLOWED_DIR = "/var/log/app"

def safe_path_within(base_dir, arg):
    base_real = os.path.realpath(base_dir)
    candidate = arg if os.path.isabs(arg) else os.path.join(base_dir, arg)
    real = os.path.realpath(candidate)
    return real if (real == base_real or real.startswith(base_real + os.sep)) else None

def validate_args(command, args):
    allowed_flags = ALLOWED_FLAGS.get(command, set())
    positional = []
    for arg in args:
        if arg.startswith("-"):
            if arg not in allowed_flags:
                return f"BLOCKED: flag '{arg}' is not allowed for '{command}'."
        else:
            positional.append(arg)
    if command in PATH_COMMANDS:
        for arg in positional:
            if safe_path_within(ALLOWED_DIR, arg) is None:
                return f"BLOCKED: path '{arg}' escapes {ALLOWED_DIR}."
    return None

# ── DEFINE TOOLS ──────────────────────────────────────────
# "run_diagnostic" takes an allow-listed command name + an args list —
# never a single free-form shell string.
tools = [
    {"name":"run_diagnostic","description":"Run one allow-listed diagnostic command",
     "input_schema":{"type":"object","properties":{
        "command":{"type":"string","enum":sorted(ALLOWED_COMMANDS)},
        "args":{"type":"array","items":{"type":"string"}}},"required":["command"]}},
    {"name":"write_file","description":"Write content to a file (requires approval)",
     "input_schema":{"type":"object","properties":{"path":{"type":"string"},"content":{"type":"string"}},"required":["path","content"]}},
]

def execute_tool(name, inputs, approve_risky=False):
    if name == "run_diagnostic":
        command = inputs["command"]
        args = inputs.get("args", [])
        if command not in ALLOWED_COMMANDS:
            return f"BLOCKED: '{command}' is not on the allow-list."
        error = validate_args(command, args)
        if error:
            return error
        r = subprocess.run([command, *args], shell=False,
                            capture_output=True, text=True, timeout=30)
        return r.stdout[:2000] + r.stderr[:500] or "(no output)"
    if name == "write_file":
        if not approve_risky:
            return f"APPROVAL NEEDED before writing to: {inputs['path']}"
        open(inputs["path"],"w").write(inputs["content"])
        return f"Written {len(inputs['content'])} bytes to {inputs['path']}"

# ── AGENT LOOP ────────────────────────────────────────────
def agent(task, system="You are a helpful DevOps assistant. Use tools to complete tasks.", max_steps=10):
    messages = [{"role":"user","content":task}]
    for step in range(max_steps):
        r = client.messages.create(model=MODEL,max_tokens=4096,
            system=system,tools=tools,messages=messages)
        messages.append({"role":"assistant","content":r.content})
        if r.stop_reason == "end_turn":
            return next((b.text for b in r.content if hasattr(b,"text")),"Done")
        if r.stop_reason == "tool_use":
            results = [{"type":"tool_result","tool_use_id":b.id,
                        "content":execute_tool(b.name,b.input)}
                       for b in r.content if b.type=="tool_use"]
            messages.append({"role":"user","content":results})
    return "Max steps reached"

result = agent("Check disk usage and list top 5 largest files in /tmp")
print(result)

# ── OPENAI FUNCTION CALLING ───────────────────────────────
from openai import OpenAI
oai = OpenAI()
OAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs

def oai_agent(task, tools_def, executor, max_steps=10):
    messages = [{"role":"user","content":task}]
    for _ in range(max_steps):
        r = oai.chat.completions.create(model=OAI_MODEL,messages=messages,tools=tools_def,tool_choice="auto")
        msg = r.choices[0].message
        messages.append(msg)
        if r.choices[0].finish_reason == "stop": return msg.content
        if r.choices[0].finish_reason == "tool_calls":
            for tc in msg.tool_calls:
                result = executor(tc.function.name, json.loads(tc.function.arguments))
                messages.append({"role":"tool","tool_call_id":tc.id,"content":str(result)})

# ── MULTI-AGENT PATTERN ───────────────────────────────────
def orchestrator(task):
    plan_agent = agent(f"Break this into 3-5 steps: {task}", max_steps=3)
    steps = [s.strip() for s in plan_agent.split("\n") if s.strip() and s[0].isdigit()]
    results = []
    for step in steps:
        result = agent(step, max_steps=5)
        results.append(result)
    return "\n".join(results)
```

**Common mistake + fix:** Allow-listing the command name isn't enough — `find -delete` or `cat ~/.ssh/id_rsa` are still possible. Allow-list flags and restrict paths too, the way `validate_args` does above, on top of the `shell=False`/arguments-as-a-list fix that keeps a model-supplied string from ever reaching a shell in the first place.
