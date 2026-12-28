// AI Engineer workbook: agent and RAG frameworks. Package names, imports and
// versions read on each project's docs and PyPI page on 2026-12-28; the code
// calls hosted models, so it is reviewed against the docs, not executed.
import type { PrepSection } from "../types";
import { checked, docTask, qa, S } from "./sources";

const B = "/prep/ai-engineer";
const NEEDS_CLAUDE = "the Claude API (an API key; billed per token)";

export const frameworks: PrepSection = {
  slug: "frameworks",
  title: "Frameworks: which one, and when none",
  intro: "The same helpdesk agent in the Claude Agent SDK, the OpenAI Agents SDK, Google's ADK, LangGraph, LlamaIndex and DSPy, so you can compare their shapes, plus how to choose and when to use none. Package versions were read on PyPI and the projects' docs on 28 December 2026. The code calls hosted models, so it was reviewed against the docs, not run.",
  items: [
    qa("fw01", { level: "Basic", title: "The framework landscape, as of today", tags: ["frameworks"], volatile: true,
      sources: [S.agentSdk, S.openaiAgentsPypi, S.adkPypi, S.langgraphPypi, S.llamaindexPypi, S.dspyPypi, S.autogen, S.agentFramework],
      v: checked("Read on 2026-12-28: Claude Agent SDK docs (pip claude-agent-sdk; renamed from the Claude Code SDK); PyPI headers: openai-agents 0.30.0 (24 Dec 2026), google-adk 2.17.1 (17 Dec 2026), langgraph 1.3.6 (22 Dec 2026), llama-index 0.14.26 (13 Nov 2026), dspy 3.5.1 (18 Dec 2026), agent-framework 1.29.0 (18 Dec 2026); microsoft/autogen archived 20 Nov 2026."),
      answer: "| Framework | pip package | Good at | Latest seen (28 Dec 2026) |\n|---|---|---|---|\n| Claude Agent SDK | `claude-agent-sdk` | The Claude Code agent loop as a library: built-in file and shell tools, MCP, hooks, permissions, subagents | (version not shown on the docs page) |\n| OpenAI Agents SDK | `openai-agents` | Small set of primitives: agents, tools, handoffs, guardrails, sessions, tracing | 0.30.0 |\n| Google ADK | `google-adk` | Agents and graph workflows, Gemini-first | 2.17.1 |\n| LangGraph | `langgraph` | Explicit state graphs, checkpoints, human-in-the-loop | 1.3.6 |\n| LlamaIndex | `llama-index` | Document loading, indexing and query engines for RAG | 0.14.26 |\n| DSPy | `dspy` | Programs of typed signatures, with optimisers that tune prompts against a metric | 3.5.1 |\n| Microsoft Agent Framework | `agent-framework` | Microsoft's successor to AutoGen and Semantic Kernel agents | 1.29.0 |\n\nAutoGen's repository was archived on 20 November 2026 (\"no longer maintained\"); new work goes to Microsoft Agent Framework. Versions move every week: pin them, and read the changelog before upgrading." }),
    docTask("fw02", { level: "Intermediate", title: "Claude Agent SDK: the helpdesk agent with one custom tool", tags: ["claude-agent-sdk"], sources: [S.agentSdk, S.agentSdkPy],
      task: "Give the Claude Agent SDK one in-process tool (`search_docs`) and allow only that tool.",
      code: `import asyncio, json
from claude_agent_sdk import ClaudeAgentOptions, create_sdk_mcp_server, query, tool

@tool("search_docs", "Search the public help-centre documents", {"query": str})
async def search_docs(args):
    hits = search(args["query"])                   # your retrieval code (task rg05)
    return {"content": [{"type": "text", "text": json.dumps(hits)}]}

helpdesk = create_sdk_mcp_server(name="helpdesk", version="1.0.0", tools=[search_docs])
options = ClaudeAgentOptions(
    system_prompt="Answer SynfraNotes questions from search_docs results only. Cite [KB-xxx].",
    mcp_servers={"helpdesk": helpdesk},
    allowed_tools=["mcp__helpdesk__search_docs"],  # nothing else: no file or shell tools
    max_turns=6,
)

async def main():
    async for message in query(prompt="How long does the password reset link work?", options=options):
        print(message)

asyncio.run(main())`,
      needs: NEEDS_CLAUDE, docs: "the Claude Agent SDK docs (overview; Python reference: query, ClaudeAgentOptions, @tool, create_sdk_mcp_server, allowed_tools)",
      expected: "A stream of messages: the model's tool call to `mcp__helpdesk__search_docs`, the tool result, then a final answer citing KB-003.",
      after: [{ md: "The Agent SDK ships powerful built-in tools (reading and editing files, running shell commands, web search). For a customer-facing bot, list only the tools it needs in `allowed_tools`, and use `can_use_tool` or hooks for anything that writes. The docs note that third-party products should authenticate with an API key." }] }),
    docTask("fw03", { level: "Intermediate", title: "OpenAI Agents SDK: triage with a handoff to billing", tags: ["openai-agents-sdk", "handoffs"], sources: [S.openaiAgents, S.openaiAgentsPypi],
      task: "Build a triage agent that answers product questions and hands billing questions to a billing agent.",
      code: `import json
from agents import Agent, Runner, function_tool

@function_tool
def search_docs(query: str) -> str:
    """Search the public help-centre documents."""
    return json.dumps(search(query))               # your retrieval code (task rg05)

billing = Agent(name="Billing", instructions="Handle refund and invoice questions from the documents. Never approve a refund: say a person decides.", tools=[search_docs])
triage = Agent(name="Triage", instructions="Answer product questions with search_docs. Hand refund and invoice questions to Billing.", tools=[search_docs], handoffs=[billing])

result = Runner.run_sync(triage, "Can I get a refund on an annual plan bought 9 days ago?")
print(result.final_output)`,
      needs: "the OpenAI API (an API key; billed per token)", docs: "the OpenAI Agents SDK docs (Agent, Runner, tools, handoffs, guardrails, tracing)",
      expected: "Triage hands the conversation to Billing, which answers from KB-001 (full refund within 14 days) without approving anything.",
      after: [{ md: "Its other primitives: **guardrails** (checks that run on input or output and can stop the run), **sessions** (conversation memory) and **tracing** (on by default, to the OpenAI dashboard; decide whether your data may go there)." }] }),
    docTask("fw04", { level: "Intermediate", title: "Google ADK: the helpdesk agent", tags: ["google-adk"], sources: [S.adk, S.adkPypi],
      task: "Define the helpdesk agent with Google's Agent Development Kit, using a plain Python function as its tool.",
      code: `from google.adk.agents import LlmAgent

def search_docs(query: str) -> dict:
    """Search the public help-centre documents and return matching ids and titles."""
    return {"results": search(query)}              # your retrieval code (task rg05)

root_agent = LlmAgent(
    name="helpdesk",
    model="gemini-4-neon",
    instruction="Answer SynfraNotes questions using search_docs only. Cite [KB-xxx].",
    tools=[search_docs],
)`,
      needs: "the Gemini API or Vertex AI (credentials; billed per token)", docs: "the ADK docs (adk.dev: Agent / LlmAgent, workflows) and PyPI google-adk",
      expected: "An agent object; run it with the ADK runner or its dev UI as in the ADK quickstart. ADK 2 also has graph `Workflow`s and sequential, parallel and loop workflow agents for fixed steps.",
      after: [{ md: "The model id is the one in ADK's own examples on 28 December 2026; Gemini ids change (several 2.5 ids now route to newer models). Keep it in configuration." }] }),
    docTask("fw05", { level: "Intermediate", title: "LangGraph: retrieve, then answer, with a checkpoint", tags: ["langgraph"], sources: [S.langgraph, S.langgraphPypi],
      task: "Model the helpdesk answer as a two-node graph with state, saved per conversation by a checkpointer.",
      code: `from typing import TypedDict
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph

class State(TypedDict, total=False):
    question: str
    docs: list
    answer: str

def retrieve(state: State):
    return {"docs": search(state["question"])}                   # task rg05
def answer(state: State):
    return {"answer": call_model(state["question"], state["docs"])}  # your model call

g = StateGraph(State)
g.add_node("retrieve", retrieve)
g.add_node("answer", answer)
g.add_edge(START, "retrieve")
g.add_edge("retrieve", "answer")
g.add_edge("answer", END)
app = g.compile(checkpointer=InMemorySaver())
out = app.invoke({"question": "Can guests edit on the Free plan?"}, config={"configurable": {"thread_id": "T-0017"}})
print(out["answer"])`,
      needs: NEEDS_CLAUDE + " or another provider, inside call_model", docs: "the LangGraph overview (StateGraph, START, END, add_node, add_edge, compile) and the LangChain docs (InMemorySaver)",
      expected: "The final state with `docs` from KB-022 and an answer saying Free-plan guests can only view. With the checkpointer, the same `thread_id` continues the conversation.",
      after: [{ md: "LangGraph shines when the flow has branches, loops and pauses for a person (its interrupts), and when you need to resume a run. For two fixed steps, plain functions are simpler (fw10)." }] }),
    docTask("fw06", { level: "Intermediate", title: "LlamaIndex: a query engine over the help centre", tags: ["llamaindex", "rag"], sources: [S.llamaindex, S.llamaindexPypi],
      task: "Load the help-centre documents into a LlamaIndex vector index and ask a question.",
      code: `import json
from llama_index.core import Document, VectorStoreIndex

rows = [json.loads(l) for l in open("helpdesk_docs.jsonl", encoding="utf-8")]
docs = [Document(text=r["text"], metadata={"id": r["id"], "title": r["title"]})
        for r in rows if r["status"] == "current" and r["audience"] == "public"]
index = VectorStoreIndex.from_documents(docs)      # uses Settings.embed_model
engine = index.as_query_engine(similarity_top_k=3)  # and Settings.llm
response = engine.query("Which formats can I export my notes in?")
print(response, [n.metadata["id"] for n in response.source_nodes])`,
      needs: "an embedding model and an LLM configured in Settings (hosted ones need keys)", docs: "the LlamaIndex framework docs (Document, VectorStoreIndex, Settings; migrating from ServiceContext to Settings) and PyPI llama-index",
      expected: "An answer naming Markdown, PDF and JSON, with KB-005 among the source nodes.",
      after: [{ md: "Note the filter on `status` and `audience` before indexing (rg12, rg13). Old tutorials pass a `ServiceContext`; current LlamaIndex uses `Settings` instead." }] }),
    docTask("fw07", { level: "Advanced", title: "DSPy: a triage program tuned against a metric", tags: ["dspy", "optimisation"], sources: [S.dspy, S.dspyPypi],
      task: "Write ticket triage as a DSPy signature, and let an optimiser tune it against the labelled tickets.",
      code: `import json
import dspy

dspy.configure(lm=dspy.LM("anthropic/claude-haiku-5-5"))

class Triage(dspy.Signature):
    """Classify a SynfraNotes support ticket."""
    subject: str = dspy.InputField()
    body: str = dspy.InputField()
    category: str = dspy.OutputField(desc="refund, billing, login, export, api, outage, sso, bug, feature, account or privacy")

triage = dspy.Predict(Triage)
tickets = [json.loads(l) for l in open("tickets.jsonl", encoding="utf-8")]
trainset = [dspy.Example(subject=t["subject"], body=t["body"], category=t["label_category"]).with_inputs("subject", "body") for t in tickets[:40]]
metric = lambda ex, pred, trace=None: ex.category == pred.category

optimiser = dspy.MIPROv2(metric=metric, auto="light")
tuned = optimiser.compile(triage, trainset=trainset)
print(tuned(subject="Getting 429 errors", body="Our sync script gets HTTP 429.").category)`,
      needs: NEEDS_CLAUDE, docs: "dspy.ai (Signatures, Modules, optimizers including MIPROv2 and GEPA, dspy.LM) and PyPI dspy",
      expected: "After compiling, `api`. Keep the last 20 tickets out of training and score the tuned program on them, or the number is meaningless.",
      after: [{ md: "DSPy's idea: write the task as typed inputs and outputs plus a metric, and let an optimiser (MIPROv2, GEPA and others) search prompts and examples. Worth it when you have labelled data and a clear metric; overkill for a one-off prompt. Optimising calls the model many times, so it costs money." }] }),
    qa("fw08", { level: "Intermediate", title: "What changed in LangChain, and what do you still see in old code?", tags: ["langchain"], volatile: true, sources: [S.langchainChroma, S.langgraph],
      v: checked("LangChain docs read on 2026-12-28: `from langchain.agents import create_agent` (built on LangGraph); the Chroma integration page uses `from langchain_chroma import Chroma` (langchain-chroma 1.2.0)."),
      answer: "In LangChain v1, agents are built with `create_agent` (on top of LangGraph). Old code with `AgentExecutor`, `initialize_agent`, `LLMChain` or `RetrievalQA` is legacy (kept in `langchain-classic`). Integrations live in partner packages: the docs use `from langchain_chroma import Chroma` rather than the old community import. In an interview, say you'd migrate legacy chains to LCEL runnables or LangGraph, and pin versions because the package layout changed." }),
    qa("fw09", { level: "Intermediate", title: "A framework you depend on is archived. What do you do?", tags: ["frameworks", "risk"], volatile: true, sources: [S.autogen, S.agentFramework],
      v: checked("microsoft/autogen README read on 2026-12-28: archived 20 Nov 2026, \"Project archived and no longer maintained\", no bug or security fixes; new users should start with Microsoft Agent Framework (PyPI agent-framework 1.29.0)."),
      answer: "This happened: AutoGen's repository was archived on 20 November 2026, with no more bug or security fixes, and Microsoft points new users to Microsoft Agent Framework. Steps: pin the last version and stop adding features on it; list what you use (agents, tools, memory, tracing); keep your own logic (prompts, tools, evals) out of framework classes so it moves easily; port behind the same eval set and compare scores. The lesson for design rounds: wrap the framework, so business logic doesn't depend on it." }),
    qa("fw10", { level: "Intermediate", title: "When do you use no framework at all?", tags: ["frameworks", "design"],
      answer: `Often. A RAG answer is "retrieve, build a prompt, call the model, check citations": fifty lines of your own code with the provider SDK ([Foundations](${B}/foundations) f10). Without a framework you see every request, debug faster and avoid churn. Reach for one when you need what it gives for free: durable state and resumable graphs (LangGraph), a full coding agent (Claude Agent SDK), prompt optimisation (DSPy), many document loaders (LlamaIndex). Interviewers like hearing *why* you chose one, not *that* you did.` }),
  ],
};
