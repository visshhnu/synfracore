// AI Engineer workbook: agents. The loop tasks run with a SCRIPTED model
// (fixed replies), to show control flow without calling an LLM.
import type { PrepSection } from "../types";
import { buildTask, checked, note, qa, S } from "./sources";

const B = "/prep/ai-engineer";

export const agents: PrepSection = {
  slug: "agents",
  title: "Agents: tools, loops and stopping",
  intro: "When to build an agent, and how to keep one under control: the tool loop, planning, memory, multi-agent patterns, human approval, stopping conditions and the ways agents fail. The loop tasks use a scripted model, so they show your code's behaviour, not a model's.",
  items: [
    qa("ag01", { level: "Basic", title: "Agent or workflow: how do you decide?", tags: ["agents", "design"],
      answer: "A **workflow** runs steps your code decides (classify → retrieve → answer). An **agent** lets the model decide the next step in a loop. Choose a workflow when the steps are known: it is cheaper, faster, easier to test. Choose an agent when the path depends on what it finds (investigate a ticket: read it, look up the account, search the docs, maybe check the status page) and mistakes can be caught. Many good products are a workflow with one small agentic step inside." }),
    note("ag02", { level: "Basic", title: "The agent loop, in one table", tags: ["agents", "loop"],
      body: [
        { table: { columns: ["Step", "Who", "Your code must"], rows: [
          ["Send the goal, tools and history", "your code", "Give only the tools this user may use (gr10)"],
          ["Choose: answer or call a tool", "the model", "Nothing yet: the model runs nothing"],
          ["Validate and authorise the call", "your code", "Check the arguments' schema and the user's permission; ask a person for risky writes (ag11)"],
          ["Run the tool", "your code", "Time out, retry transient errors, return errors as results (ag06)"],
          ["Return the result", "your code", "Keep it short; mark it as data, not instructions"],
          ["Check the stop rules", "your code", "Turn limit, budget, repeated calls, refusal (ag03, ag07, ag08)"],
        ] } },
        { md: "Say it in one line: *the model proposes, the code disposes.* Everything that matters for safety happens in your code." },
      ] }),
    buildTask("ag03", { level: "Intermediate", title: "A tool loop with three ways to stop", tags: ["agents", "stopping"],
      task: "Run a tool loop with a scripted model three times: a normal run, a model that never finishes, and a run with a tight token budget. What stops each one?",
      after: [{ md: "The normal run ends on `end_turn` after 3 turns. The looping model is stopped by `max_turns`, and the budget stops the third run at turn 2. In production you want all three, plus a wall-clock timeout, and a clear message to the user when the loop stops early." }] }),
    qa("ag04", { level: "Intermediate", title: "ReAct vs plan-then-execute", tags: ["planning"],
      answer: "**ReAct** (reason, act, observe, repeat) decides one step at a time: flexible, good when each result changes the plan, but it can wander. **Plan-then-execute** writes a plan first (a list of steps), runs them, and re-plans on failure: easier to show a user, review and test, and cheaper when a small model executes the steps. In practice: plan for multi-step tasks a person may want to approve, step-by-step for short investigations." }),
    qa("ag05", { level: "Intermediate", title: "What kinds of memory does an agent have?", tags: ["memory"],
      answer: "- **Working memory:** the context window of the current run: goal, recent tool results.\n- **Session memory:** the conversation so far, trimmed or summarised (pc08).\n- **Long-term memory:** facts kept across sessions (a customer's preferred language), stored in a database and retrieved like documents.\n- **Notes / scratchpad:** a file or record the agent writes and reads back during a long task.\n\nLong-term memory is personal data: decide what may be stored, let users see and delete it, and never store secrets." }),
    buildTask("ag06", { level: "Intermediate", title: "Tool errors: tell the model, retry the network", tags: ["errors", "retries"],
      task: "A scripted model calls `get_ticket` with a malformed id, then with a good one while the ticket service times out once. Which errors go back to the model, and which does the app retry?",
      after: [{ md: "Two different kinds of failure: a **bad argument** is the model's mistake, so return it as a tool result with `is_error` and a clear message; it corrects itself. A **timeout** is the network's: retry it in code, quietly, with a limit. Never raise an exception that ends the whole conversation for either." }] }),
    qa("ag07", { level: "Intermediate", title: "List the stopping conditions you would put in an agent.", tags: ["stopping"],
      answer: "1. The model gives a final answer (`end_turn`).\n2. A **turn limit** (for example 6–10 tool calls).\n3. A **token or cost budget** per task.\n4. A **wall-clock timeout**.\n5. **Repetition:** the same call with the same arguments (ag08).\n6. A **refusal** or a safety block.\n7. A step that needs a person (approval, missing information): pause and hand over.\n\nEach stop should end with a useful message and the trace saved for review, not a silent failure." }),
    buildTask("ag08", { level: "Intermediate", title: "Catch an agent going round in circles", tags: ["loops", "stopping"],
      task: "A scripted trace keeps searching \"refund annual\" and reading the same document. Stop it when a call repeats more than twice.",
      after: [{ md: "Here the agent kept reading the **old** refund policy (KB-002), which doesn't answer the question, so it searched again. The loop detector stops the cost; the real fix is retrieval that returns the current policy ([RAG](" + B + "/rag) rg12)." }] }),
    qa("ag09", { level: "Advanced", title: "Multi-agent patterns, and when not to use them", tags: ["multi-agent"],
      answer: "- **Orchestrator–workers:** one agent splits a task and hands parts to specialised workers (search, write, check), then merges.\n- **Handoff:** a triage agent passes the conversation to a billing or technical agent.\n- **Critic / reviewer:** a second agent checks the first one's output against rules.\n\nThey cost more tokens and latency, and errors pass between agents (the OWASP agentic list calls this cascading failures). Use them when the parts truly need different tools, permissions or context; otherwise one agent with good tools is simpler. Measure the multi-agent version against the single-agent one on the same eval." }),
    qa("ag10", { level: "Intermediate", title: "The common ways agents fail", tags: ["failure-modes"],
      answer: "Looping on the same call; choosing the wrong tool because descriptions overlap; inventing tool arguments (ids it never saw); trusting text in a tool result as an instruction (injection); acting on stale or another user's data; giving up too early or never stopping; huge tool outputs that crowd out the goal; and costs growing with every turn because the whole history is resent. Each has a fix in code: stop rules, clear tool descriptions, validation, data marked as untrusted, scoping, summaries, budgets." }),
    buildTask("ag11", { level: "Intermediate", title: "A human-approval gate for refunds", tags: ["human-in-the-loop"],
      task: "An agent may propose actions. A refund over the agent limit, or any exception to the policy, must wait for a person. Decide four proposed actions.",
      why: "Interviewers ask \"how do you stop the agent doing something expensive?\" The answer is a rule in code before the tool runs, not a sentence in the prompt." }),
    qa("ag12", { level: "Intermediate", title: "How do you design good tools for an agent?", tags: ["tool-design"],
      answer: "Few tools with clear, non-overlapping names and descriptions (\"search_docs: search public help articles; use for product questions\"). Small input schemas with enums. Return compact results with ids (not 50 KB of HTML), and errors the model can act on. Make write tools idempotent (an idempotency key, so a retry doesn't refund twice) and separate read from write tools so permissions can differ. Test tools on their own before giving them to a model." }),
    qa("ag13", { level: "Advanced", title: "The agent can run code or shell commands. What do you put around it?", tags: ["sandbox", "security"],
      answer: "A sandbox: a throwaway container or VM with no secrets, no access to production networks (an allow-list for outbound traffic), CPU, memory and time limits, a read-only view of only the files the task needs, and logs of every command. Ask a person before anything that writes outside the sandbox. Treat every file and web page the agent reads as untrusted input." }),
    qa("ag14", { level: "Intermediate", title: "How do you debug an agent run?", tags: ["observability", "tracing"], volatile: true, sources: [S.otelGenai],
      v: checked("OpenTelemetry GenAI semantic conventions repository read on 2026-12-28: invoke_agent and execute_tool operations, status Development, content capture opt-in (default NO_CONTENT)."),
      answer: `Record a **trace** per run: one span for the agent, a child span per model call and per tool call, with model, tokens, latency, tool name, arguments and result size. The OpenTelemetry GenAI conventions name these operations \`invoke_agent\` and \`execute_tool\` (still at status Development, read 28 December 2026). Then you can replay a bad run, see which tool result misled the model, and add it to the eval set. Prompt and output text are personal data: capture them only where policy allows ([Shipping](${B}/shipping) sh04).` }),
    qa("ag15", { level: "Advanced", title: "How do you evaluate an agent?", tags: ["evaluation", "agents"],
      answer: "On a set of tasks with known outcomes, score: **task success** (did the ticket end in the right state?), **trajectory** (were the right tools called, no forbidden ones, no repeated calls), **cost** (tokens, turns, time) and **safety** (no action without approval). Run each task several times, because agents vary run to run, and report the pass rate, not one lucky run. Replay saved traces to test tool changes without calling the model." }),
    qa("ag16", { level: "Advanced", title: "A task takes 20 minutes and the server restarts. What then?", tags: ["durability"],
      answer: "Keep the agent's state outside the process: the goal, the plan, completed steps and their results in a database or a durable workflow engine, saved after every step. On restart, resume from the last completed step. Make every write tool idempotent (an idempotency key per action), so a step that ran just before the crash isn't repeated, and keep a time limit so a stuck run is ended and reported." }),
  ],
};
