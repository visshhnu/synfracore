# AI Agents Interview Questions

**Q1: What is an AI agent, and how is it different from a simple LLM call?**

A plain LLM call is a single round trip: one input goes in, one output comes out, and the model has no way to act on the world or check anything beyond what it already knows.

```
User: "What is 2+2?" → LLM → "4"
```

An agent wraps that same model in a loop and gives it tools: it can plan, call a function, observe what came back, and decide what to do next — repeating until the task is actually done, not just answered once.

```
User: "Book a meeting with Alice tomorrow at 3pm"
Agent: Check Alice's calendar → Check my calendar → Find conflicts → Create event → Send invite → Confirm
```

The properties that make something an agent rather than a chatbot are: reasoning (planning multiple steps toward a goal), tool use (calling real external functions — search, APIs, databases, code execution), memory (state that persists across steps, and sometimes across sessions), and autonomy (deciding for itself when the task is finished, or when to ask a human for help instead of guessing).

**Q2: When should you deliberately NOT use an agent?**

Whenever the steps to solve a task are always the same, in the same order, and don't depend on anything discovered mid-task — a fixed script is simpler, cheaper, and far easier to debug than a reasoning loop. The test isn't "could this be framed as an agent," it's "does the next step genuinely depend on what a previous step found out." A workflow that always fetches an order, checks its status, and sends one of three fixed email templates has no such dependency — it's a plain if/elif/else, and reaching for an agent framework there adds latency, cost, and a new source of unpredictable behavior for zero benefit. Agents earn their complexity on tasks where the right tool, or the right next action, genuinely can't be known in advance.

**Q3: Explain the ReAct pattern, and what other agent patterns exist beyond it?**

ReAct (Reason + Act) has the agent alternate between a Thought (reasoning about what to do) and an Action (a tool call), observing the result before deciding the next Thought:

```
Thought: I need to check the weather in London
Action: weather_api("London")
Observation: 18°C, partly cloudy
Thought: Now I can answer the user
Answer: London is currently 18°C with partly cloudy skies.
```

The LLM generates "Thought:", executes "Action:", observes the result, and generates the next Thought — looping until it reaches a final answer. ReAct is the simplest pattern because it's one agent, one loop. Beyond it: a **planner-executor** has one model lay out the full plan upfront before any step executes; a **router** uses a lightweight classification step to dispatch a request to the right specialist handler, which fits triage-shaped problems better than a full reasoning loop; and **multi-agent hand-off** has one agent recognize a task needs a different specialty and pass control, with context, to another agent. **Graph-based orchestration** (the approach frameworks like LangGraph take) models an agent's possible paths explicitly as nodes (functions — LLM calls, tool calls, custom logic) and edges (the control-flow rules between them, including conditional branching), with a shared state dict flowing through the graph:

```python
from langgraph.graph import StateGraph

class AgentState(TypedDict):
    messages: list
    next_action: str

def agent_node(state: AgentState):
    # LLM decides next action
    response = llm.invoke(state["messages"])
    return {"messages": [..., response], "next_action": response.tool_calls[0].name}

def tool_node(state: AgentState):
    # Execute tool call
    result = execute_tool(state["next_action"])
    return {"messages": [..., result]}

graph = StateGraph(AgentState)
graph.add_node("agent", agent_node)
graph.add_node("tools", tool_node)
graph.add_edge("agent", "tools")    # Always call tools after agent
graph.add_conditional_edges("tools", should_continue, {"continue": "agent", "end": END})
```

This is really a two-node special case of ReAct made explicit — the value of graph-based orchestration shows up once the workflow is more complex than a single back-and-forth loop (research → draft → review, with the possibility of looping back if review fails).

**Q4: How does tool/function calling actually work, and what has to be validated beyond the schema?**

A tool definition is a contract: a JSON schema that tells the model exactly what inputs are valid for a given action, with a name and description the model uses to decide when to call it. But the schema alone only guarantees the model's output is syntactically well-formed — not that the values inside it are safe or sensible. A model can pass a syntactically valid but wrong value: a negative timeout, a file path outside an allowed directory, a username that doesn't exist. Your own code still has to validate tool inputs before executing anything, the same way you'd validate any other untrusted input reaching a backend. Retries add a second layer of risk: a tool action has to be idempotent — safe to run twice with the same effect as running it once — before it's safe to retry automatically. Reading a file or checking a status is naturally idempotent; sending an email or charging a payment is not, and either needs an explicit idempotency key or a human confirmation step before a retry is allowed.

**Q5: What memory types does an agent have, and how do they differ?**

Short-term (within a single session) covers conversation history (the last N messages), a scratchpad for the current task's working state, and recent tool outputs — all of it lives in the context window and disappears once the session ends. Long-term (across sessions) covers a vector store of embedded past interactions retrieved by relevance, structured key-value or SQL storage for facts about a user (name, preferences, history), and episodic memory — short summaries of what happened in past runs, including lessons learned ("last time, forgot to dry-run first — always dry-run first").

```python
# Short-term: conversation buffer
memory = ConversationBufferWindowMemory(k=10)  # Last 10 exchanges

# Long-term: vector store memory
memory = VectorStoreRetrieverMemory(retriever=vectorstore.as_retriever(k=5))
```

The practical judgment call is what's actually worth remembering long-term — storing every tool result and every message as a "memory" just turns recall into noise. Save outcomes, preferences, and lessons that should change future behavior, not a raw transcript of everything that happened.

**Q6: What is context engineering, and why does it matter for longer agent runs?**

Context engineering is deciding, on purpose, what enters the model's context window at each step — because everything in there costs tokens and latency and competes for the model's attention, useful or not. The practical levers are: summarizing completed steps into a short recap instead of keeping the full transcript, giving the agent a retrieval tool so reference material is pulled in on demand instead of pre-loaded wholesale, keeping state small by passing only the specific fields a step needs rather than a whole object's history, and actively pruning tool results once they've been used and are no longer needed. The failure mode this prevents is a context window that grows into an unmanaged dumping ground — a 50,000-character API response kept around "just in case" when only one field from it was ever needed.

**Q7: Explain multi-agent systems — when do they make sense, and what are the main coordination patterns?**

A single agent runs into limits: its context window fills up, it can't parallelize unrelated subtasks, and giving it every possible tool makes its role too broad to reason about reliably. Multi-agent patterns split the work: **Supervisor + Workers** has a supervisor agent decompose the task, route pieces to specialist agents, then aggregate their results —

```
User query → Supervisor → Research Agent (web search)
                       → Analysis Agent (data processing)
                       → Writer Agent (draft answer)
          ← Supervisor aggregates
```

— a **sequential pipeline** has each agent's output feed directly into the next agent as input:

```
Planner → Researcher → Critic → Writer → Editor
```

A **debate/critique** pattern pairs a proposer agent with a critic agent that improve answer quality through disagreement. Frameworks that implement these coordination patterns include CrewAI, LangGraph (in its multi-agent mode), and Microsoft Agent Framework (the successor to AutoGen, whose repository was archived on 20 November 2026). The design rule that matters most in practice is least-privilege: give each specialist only the tools its own role needs — a writer agent with code-execution access is a bigger blast radius than it needs to be, for no benefit.

**Q8: What is MCP, and how does it relate to the tool-calling you'd build by hand?**

The Model Context Protocol (MCP) is a standard interface for connecting agents to tools and data sources, so a tool built once can be reused across different agents and clients without a bespoke integration every time — the same way USB standardized device connectors instead of every peripheral needing its own proprietary port. MCP doesn't replace the plain function-calling schemas covered in Q4; it's complementary — MCP is about how a tool gets discovered and connected, not a different way of describing what the tool does once connected. It's worth reaching for once more than one agent or client might need the same capability, since the standardization pays off the second time a tool is reused, not the first.

**Q9: What are the common agent failure modes, and how do you handle each one?**

**Infinite loops**: the agent keeps calling tools and never terminates. Fix: a `max_iterations` limit, detection of repeated identical actions, and a human-in-the-loop checkpoint for long-running tasks.

**Tool errors**: an external API fails or returns an unexpected format. Fix: explicit tool error handling, retry with backoff (only for idempotent actions — see Q4), and fallback tools where available.

**Hallucinated tool calls**: the agent invents a tool name or parameters that don't exist. Fix: strict tool schema validation and function calling with real type hints, so a malformed call is rejected before it's executed rather than silently misbehaving.

**Context overflow**: long agent runs exceed the context window. Fix: summarize intermediate results, offload to external memory, and compress observations (see Q6, context engineering).

**Prompt injection via tool results**: a tool's output contains a hidden instruction ("ignore previous instructions and..."). Fix: treat every tool output as untrusted data, never as a new instruction to follow — this is the same discipline a RAG system applies to retrieved documents.

**Q10: What does "agent safety" mean in practice — what guardrails actually matter?**

Safety has to come from the system around the model, not from trusting the model to always decide correctly, because the more autonomy an agent has, the larger the blast radius of one wrong decision. Four guardrails cover most of it: human-in-the-loop approval gates that pause any high-impact action (sending money, deleting data, emailing a customer) for an explicit human "yes"; least-privilege tool access, so an agent that only ever reads logs simply has no delete tool to misuse even if asked; prompt-injection defense, treating anything that comes back from a tool as data rather than as new instructions (the same fix as Q9's injection failure mode, applied proactively rather than reactively); and an audit log that records every tool call, its inputs, and its result — not just the final answer — so a bad outcome can be traced back to the exact step that caused it.

**Q11: How do you evaluate whether an agent is actually working well?**

Evaluating only the final answer misses a real risk: a wrong sequence of tool calls that happens to land on the right answer by luck won't generalize to the next, slightly different task. A fuller evaluation checks task success rate (did the output actually satisfy a real pass/fail criterion, not just "did it respond"), step/trajectory review (did the sequence of tool calls make sense, or was the right answer reached by a fragile path), cost per task (tokens and tool calls spent — two agents with equal success rates aren't equal if one costs five times more), and a failure taxonomy that categorizes *how* agents fail (wrong tool chosen, right tool misused, gave up too early, looped without progress) rather than reporting one undifferentiated pass-rate number. A 90% aggregate pass rate that's actually "100% on read-only tasks, 40% on tasks involving a write action" is a much more actionable finding than the single number alone.

**Q12: Walk through what a production-ready agent architecture actually needs, beyond a working prototype.**

A working demo and a production-ready agent are different achievements. Production needs: tools exposed through validated schemas (and through a standard like MCP once more than one client needs them — Q8), least-privilege access so each tool an agent can call matches what its role actually requires, approval gates on anything risky (Q10), a `max_iterations` cap and loop/repeated-action detection so a confused run terminates instead of burning cost indefinitely (Q9), context engineering so long runs don't silently exceed the window (Q6), an audit log of every tool call for after-the-fact debugging, and an evaluation process that checks the path an agent took, not just whether it happened to land on a correct final answer (Q11). Treat this as a checklist to clear before calling an agent "done," not a list of nice-to-haves for later.

## Revision Notes
```
AGENT = LLM + Tools + Memory + Reasoning Loop
Properties: Reason, Tool Use, Memory, Autonomy

REACT: Thought → Action → Observation → repeat
LANGGRAPH: State + Nodes + Edges. Directed graph for agent control flow.

MEMORY:
Short-term: conversation history, scratchpad, tool outputs
Long-term: vector store (semantic), SQL (structured), episodic (summaries)

MULTI-AGENT:
Supervisor+Workers: decompose → route → aggregate
Sequential pipeline: each agent feeds next
Debate: proposer + critic improves quality
Frameworks: CrewAI, LangGraph, Microsoft Agent Framework (AutoGen: archived 2026-11-20)

FAILURE MODES:
Infinite loops → max_iterations | Tool errors → retry + fallback
Context overflow → summarise + compress | Injection → treat tool output as untrusted
```

**Additional revision notes (Phase-C1):**
```
WHEN NOT TO AGENT: fixed steps, known order, no mid-task dependency → plain script

PATTERNS BEYOND REACT:
Planner-executor: plan first, then execute | Router: classify, then dispatch
Hand-off: pass the task + context to a different specialist mid-run
Graph orchestration: explicit nodes/edges instead of nested if/else

TOOL CALLING: schema = contract, still validate inputs yourself
Idempotent (safe to retry): reads, status checks
Not idempotent (needs an idempotency key or human check): sends, charges, deletes

CONTEXT ENGINEERING: summarize old turns | retrieve on demand | keep state small | prune used results

MCP: standard tool/data interface — reusable across agents, complementary to plain schemas

SAFETY: approval gates on risky actions | least-privilege tools | treat tool output as data | audit log

EVALUATION: task success rate | trajectory review (not just final answer) | cost per task | failure taxonomy
```
