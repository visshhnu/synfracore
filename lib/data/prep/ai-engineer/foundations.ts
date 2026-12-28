// AI Engineer workbook: LLM foundations for builders. Model ids, prices and
// API shapes were read in the providers' docs on 2026-12-28.
import type { PrepSection } from "../types";
import { buildTask, checked, docTask, glossary, qa, S } from "./sources";

const B = "/prep/ai-engineer";

const CLAUDE_LOOP = `import json, os
import anthropic

client = anthropic.Anthropic()          # reads ANTHROPIC_API_KEY from the environment
MODEL = os.environ.get("LLM_MODEL", "claude-opus-5-6")
SYSTEM = "You answer SynfraNotes help questions using only the search_docs tool. Cite [KB-xxx]."
TOOLS = [{
    "name": "search_docs",
    "description": "Search the public help-centre documents. Returns matching ids, titles and text.",
    "input_schema": {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]},
}]

def run_tool(name, args):
    if name == "search_docs":
        return search_docs(args["query"])      # your retrieval code, e.g. task rg05
    raise ValueError(f"unknown tool {name}")

messages = [{"role": "user", "content": "Can I get a refund on an annual plan bought 9 days ago?"}]
for turn in range(6):                           # a hard stop, whatever the model does
    resp = client.messages.create(model=MODEL, max_tokens=4096, system=SYSTEM, tools=TOOLS, messages=messages)
    if resp.stop_reason == "refusal":
        break
    messages.append({"role": "assistant", "content": resp.content})   # unchanged
    if resp.stop_reason != "tool_use":
        break
    results = []
    for block in resp.content:
        if block.type == "tool_use":
            try:
                out = run_tool(block.name, block.input)
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": json.dumps(out)})
            except Exception as e:                # the model sees the error and can recover
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": str(e), "is_error": True})
    messages.append({"role": "user", "content": results})

# Read the text blocks by type: a thinking block can come first.
answer = "".join(b.text for b in resp.content if b.type == "text")
print(resp.stop_reason, answer)`;

const OPENAI_TOOLS = `import json, os
from openai import OpenAI

client = OpenAI()                               # reads OPENAI_API_KEY
MODEL = os.environ.get("OPENAI_MODEL", "gpt-6.2-sol")
tools = [{
    "type": "function", "name": "search_docs", "strict": True,
    "description": "Search the public help-centre documents.",
    "parameters": {"type": "object", "properties": {"query": {"type": "string"}},
                   "required": ["query"], "additionalProperties": False},
}]
items = [{"role": "user", "content": "How long does the password reset link work?"}]
resp = client.responses.create(model=MODEL, input=items, tools=tools)
items += resp.output                            # keep reasoning and call items
for item in resp.output:
    if item.type == "function_call":
        result = search_docs(**json.loads(item.arguments))
        items.append({"type": "function_call_output", "call_id": item.call_id, "output": json.dumps(result)})
resp = client.responses.create(model=MODEL, input=items, tools=tools)
print(resp.output_text)                         # do not assume output[0] is the text`;

export const foundations: PrepSection = {
  slug: "foundations",
  title: "LLM foundations for builders",
  intro: "What an AI engineer must know about the model underneath: tokens, context windows, sampling and reasoning effort, structured output, tool calling, streaming, caching and the cost of one request. Provider facts were read in the official docs on 28 December 2026.",
  items: [
    glossary("f01", { level: "Basic", title: "Words you will hear in every round", tags: ["glossary"],
      terms: [
        { term: "Token", meaning: "The unit a model reads and writes: a word, part of a word or a symbol. Prices and limits are per token." },
        { term: "Context window", meaning: "The most tokens one request can hold: system prompt, history, documents, tool results and the reply." },
        { term: "System prompt", meaning: "Instructions from the application (not the user) that set the model's role, rules and output format." },
        { term: "Embedding", meaning: "A list of numbers that represents a text's meaning, so similar texts get similar vectors. Used for search." },
        { term: "RAG (retrieval-augmented generation)", meaning: "Find the relevant documents first, put them in the prompt, and ask the model to answer from them with citations." },
        { term: "Tool (function) calling", meaning: "The model asks your code to run a named function with JSON arguments; your code runs it and returns the result." },
        { term: "Agent", meaning: "A loop in which the model keeps choosing tools until it decides it is done, or your code stops it." },
        { term: "MCP (Model Context Protocol)", meaning: "An open protocol for connecting applications to tools and data through servers that any compliant client can use." },
        { term: "Eval", meaning: "A repeatable test of an AI feature's output against expected answers or rules, run on every change." },
        { term: "Guardrail", meaning: "A check before or after the model (input filter, output validator, permission check) that blocks unsafe or wrong results." },
      ] }),
    qa("f02", { level: "Basic", title: "What is a token, and why does the same text cost different amounts on different models?", tags: ["tokens"], sources: [S.claudeTokens],
      v: checked("Token-counting endpoint (`client.messages.count_tokens`, returns `input_tokens`; counts are estimates) read on the Claude docs on 2026-12-28."),
      answer: "A tokenizer splits text into pieces from its vocabulary; common English words are often one token, rare words and many non-English scripts take several. Each model family has its own tokenizer, so the same prompt has a different token count, and therefore a different price, on each. Don't guess with \"4 characters per token\" for billing: use the provider's counter. On the Claude API that is `client.messages.count_tokens(model=..., system=..., messages=[...])`, which returns `input_tokens` (an estimate). Hindi or Tamil text usually needs more tokens than the same message in English, which matters for Indian products." }),
    qa("f03", { level: "Basic", title: "Context window vs maximum output: what are the limits today?", tags: ["context-window"], volatile: true, sources: [S.claudeModels, S.openaiModels],
      v: checked("Claude models overview (current models 1M-token context, 128K max output; Claude Haiku 4.5 200K/64K) and OpenAI models page (gpt-6.x models: 1.05M context, 128K max output) read on 2026-12-28."),
      answer: "The **context window** is everything in one request (input plus output); the **maximum output** is how many tokens the reply may have, and you set `max_tokens` (Claude) or `max_output_tokens` (OpenAI Responses) under it. Read 28 December 2026: current Claude models have a 1M-token context and 128K maximum output (the older Claude Haiku 4.5: 200K and 64K); OpenAI's gpt-6.x models list 1.05M context and 128K output. A big window is not a reason to send everything: cost and latency grow with input, and models find facts less reliably in very long prompts. Retrieval that sends the right 5 chunks usually beats sending 500 pages ([Prompt and context](" + B + "/prompting) pc10)." }),
    qa("f04", { level: "Intermediate", title: "Sampling (temperature) vs reasoning effort: which knob do you use?", tags: ["sampling", "reasoning"], volatile: true, sources: [S.claudeThinking, S.openaiFunctions],
      v: checked("Claude API: temperature/top_p/top_k removed in API version 2026-10-21 (Claude API docs, read 2026-12-23 for LESSON9b); adaptive thinking `thinking={\"type\": \"adaptive\"}` and the deprecated budget_tokens form read on 2026-12-28. OpenAI: reasoning items must be passed back with tool outputs (function-calling guide, read 2026-12-28).", "2026-12-28"),
      answer: "Older advice says \"set temperature to 0 for factual answers\". On current models that knob is mostly gone: the Claude API removed `temperature`, `top_p` and `top_k` in API version 2026-10-21, and reasoning models elsewhere expect the defaults. Temperature 0 was never a guarantee of identical output anyway.\n\nWhat you control now:\n- **Reasoning effort / thinking:** how much the model thinks before answering (Claude: `thinking={\"type\": \"adaptive\"}` and an effort level; the old fixed `budget_tokens` form is deprecated). More effort is slower and costs more output tokens, and helps on hard multi-step tasks.\n- **The prompt and the output schema:** say exactly what to return; use structured output (f07) where code reads the result.\n- **Evals:** consistency is measured, not assumed ([Evaluation](" + B + "/evaluation)).",
      mistake: ["Sending `temperature=0` to every model by habit.", "Drop sampling parameters unless the model's docs list them; get consistency from the schema, the prompt and evals."] }),
    buildTask("f05", { level: "Intermediate", title: "Cost of one helpdesk answer, per model, with and without caching", tags: ["cost", "pricing"], volatile: true, sources: [S.claudePricing],
      task: "Each helpdesk answer sends about 6,000 tokens of system prompt and documents (the same for every user), a 200-token question, and gets a 350-token reply. With 30,000 answers a month, what does each Claude model cost, and what does prompt caching save?",
      why: "\"How much will this cost at our volume?\" comes up in every design round. Do the arithmetic aloud: tokens × price, input and output separately.",
      after: [{ md: "Prices are from the Claude pricing page, read 28 December 2026: Claude Haiku 5.5 costs $0.10 per million input tokens and $0.50 per million output tokens (prompts up to 100K tokens), Claude Sonnet 5.6 $2 / $10, Claude Opus 5.6 $4 / $20; cache reads are $0.01, $0.10 and $0.20; the Batch API halves input and output. Output tokens cost 5× input, so a long reply can cost more than a long prompt. Caching only helps when the cached part is an identical prefix (f12)." }] }),
    qa("f06", { level: "Intermediate", title: "Which models are current, and how do you choose one?", tags: ["models"], volatile: true, sources: [S.claudeModels, S.openaiModels, S.geminiModels],
      v: checked("Model ids and prices read on 2026-12-28: Claude models overview (claude-opus-5-6 \"recommended for most workloads\", claude-sonnet-5-6, claude-haiku-5-5, claude-fable-5-2); OpenAI models page (gpt-6.3-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6-luna); Google models page (stable ids include gemini-3.8-flash and gemini-3.5-flash-lite; the Gemini 4 family listed)."),
      answer: "Read 28 December 2026, from each provider's models page:\n\n| Provider | Larger | Balanced | Small and cheap |\n|---|---|---|---|\n| Anthropic | `claude-opus-5-6` ($4/$20), `claude-fable-5-2` ($8/$40) | `claude-sonnet-5-6` ($2/$10) | `claude-haiku-5-5` ($0.10/$0.50) |\n| OpenAI | `gpt-6.3-astra` ($8/$40) | `gpt-6.2-sol` ($2/$10) | `gpt-6.1-terra` ($1/$5), `gpt-6-luna` ($0.10/$0.50) |\n| Google | Gemini 4 family | `gemini-3.8-flash` | `gemini-3.5-flash-lite` |\n\n(USD per million input/output tokens.) Choose by **eval, not by brand**: run your golden set on two or three candidates and pick the cheapest that passes. Keep the id in configuration (`LLM_MODEL`), never hard-coded in twenty places, because ids are retired on a schedule (the deprecations pages list dates)." }),
    qa("f07", { level: "Intermediate", title: "How do you get reliable JSON out of a model?", tags: ["structured-output"], volatile: true, sources: [S.claudeStructured, S.openaiFunctions],
      v: checked("Claude structured outputs (`output_config={\"format\": {\"type\": \"json_schema\", \"schema\": ...}}`, or `client.messages.parse(output_format=<Pydantic model>)` → `parsed_output`; not with citations or prefill) and OpenAI strict function schemas (`strict: True`, every property required, `additionalProperties: False`) read on 2026-12-28."),
      answer: "Use the provider's **structured output** feature, not a polite \"please reply in JSON\":\n- **Claude:** `output_config={\"format\": {\"type\": \"json_schema\", \"schema\": SCHEMA}}` on `messages.create`, or `client.messages.parse(..., output_format=MyPydanticModel)` and read `response.parsed_output`. (It can't be combined with citations or message prefill.)\n- **OpenAI:** a strict schema: `\"strict\": True`, every property in `required`, `\"additionalProperties\": False`.\n\nThen **validate anyway** in your code (f08): the schema guarantees shape, not truth. A category can be valid JSON and still wrong, so evals still apply." }),
    buildTask("f08", { level: "Intermediate", title: "Validate structured output before you use it", tags: ["structured-output", "validation"], sources: [S.jsonschema],
      task: "A ticket-triage model returns JSON with a category, a priority and a summary. Check three replies against the schema and decide what the app does with each.",
      mistake: ["Trusting `json.loads()` succeeding as proof the reply is usable.", "Validate against the schema (allowed values, required fields, no extra keys); on failure retry once with the error, then fail closed."] }),
    qa("f09", { level: "Intermediate", title: "Walk me through a tool call, step by step.", tags: ["tool-calling"], volatile: true, sources: [S.claudeTools, S.claudeDefineTools, S.claudeHandleTools],
      v: checked("Claude tool-use pages read on 2026-12-28: tool definition (name, description, input_schema), stop_reason \"tool_use\", tool_result with tool_use_id and is_error, results first in the next user message; forced tool_choice (any/tool) returns 400 on Claude Opus 5.6/5.5 and Sonnet 5.6/5.5 (and Fable/Mythos 5.x)."),
      answer: "1. You send the model a list of tools: `name`, `description` and a JSON Schema for the input.\n2. The model replies with `stop_reason: \"tool_use\"` and one or more `tool_use` blocks (`id`, `name`, `input`). **The model runs nothing.**\n3. Your code validates the input, checks permission, runs the function.\n4. You append the assistant's content unchanged, then a user message whose content starts with one `tool_result` per call (`tool_use_id`, `content`, and `is_error: true` if it failed).\n5. Repeat until `stop_reason` is not `tool_use` (f10).\n\nDescriptions are prompts: say when to use the tool and what it returns. On current Claude Opus and Sonnet models, forcing a tool with `tool_choice` `any`/`tool` returns a 400: steer with the prompt or use structured output instead." }),
    docTask("f10", { level: "Intermediate", title: "A complete Claude tool-use loop", tags: ["tool-calling", "claude"], sources: [S.claudeHandleTools, S.claudeThinking],
      task: "Write the loop from f09 with the Anthropic Python SDK: a turn limit, tool errors returned to the model, a refusal check and the final text read by block type.",
      code: CLAUDE_LOOP, needs: "the Claude API (an API key; billed per token)", docs: "the Claude docs (tool use overview, define tools, handle tool calls, adaptive thinking)",
      expected: "Usually two or three turns: a `search_docs` call, then an answer citing KB-001 with `stop_reason` `end_turn`. The same control flow runs offline with a scripted model in [Agents](" + B + "/agents) ag03.",
      mistake: ["Reading only the first content block as the answer.", "Join the text blocks by type: a thinking or tool-use block can come first."] }),
    buildTask("f11", { level: "Intermediate", title: "Assemble a streamed reply", tags: ["streaming"], sources: [S.claudeThinking],
      task: "A streamed reply arrives as server-sent events. Show each text delta to the user as it arrives, then build the final text and read the stop reason.",
      why: "Streaming is how chat UIs feel fast: the first words appear in under a second even when the full answer takes ten." }),
    qa("f12", { level: "Intermediate", title: "How does prompt caching work, and when does it save money?", tags: ["caching", "cost"], volatile: true, sources: [S.claudeCaching, S.claudePricing],
      v: checked("Claude prompt caching page read on 2026-12-28: `cache_control={\"type\": \"ephemeral\"}` (top level or on a block), 5-minute default TTL and a 1-hour option, minimum 512 tokens for Haiku 5.5, Opus 5.x and Sonnet 5.5/5.6 (below it nothing is cached, no error), `usage.cache_read_input_tokens` / `cache_creation_input_tokens`; pricing page: cache read 0.1× base input for most models, 0.05× for Opus and Sonnet 5.6/5.5, writes 1.25× (5 min) or 2× (1 hour)."),
      answer: "The provider stores the processed **prefix** of your prompt (tools, system prompt, fixed documents) and charges much less to read it again. On Claude (read 28 December 2026): mark it with `cache_control={\"type\": \"ephemeral\"}`; the default lifetime is 5 minutes (a 1-hour option exists); a read costs 0.1× the input price for most models (0.05× on Opus and Sonnet 5.6/5.5); a write costs 1.25× (or 2× for 1 hour); prefixes under 512 tokens on current models are silently not cached.\n\nIt saves money only when the **same bytes** come first in many requests within the lifetime. A timestamp or a user's name in the system prompt breaks it. Check `usage.cache_read_input_tokens`: if it stays 0, something in the prefix changes." }),
    docTask("f13", { level: "Intermediate", title: "The same tool call with the OpenAI Responses API", tags: ["tool-calling", "openai"], sources: [S.openaiText, S.openaiFunctions],
      task: "Interviews often ask you to compare providers. Write one function-calling round trip with the OpenAI Python SDK's Responses API.",
      code: OPENAI_TOOLS, needs: "the OpenAI API (an API key; billed per token)", docs: "the OpenAI docs (text generation with the Responses API, function calling)",
      expected: "The first response contains a `function_call` item; the second, after the `function_call_output`, has the answer in `output_text`.",
      after: [{ md: "Differences to say aloud: Claude uses `tool_use` / `tool_result` blocks inside messages; OpenAI Responses uses `function_call` / `function_call_output` items linked by `call_id`, with arguments as a JSON string. Both need the earlier output passed back. The Assistants API was shut down on 26 August 2026 (OpenAI deprecations page, read 28 December 2026): new code uses Responses." }] }),
    qa("f14", { level: "Intermediate", title: "Stop reasons: what do you do with each?", tags: ["stop-reason", "reliability"], sources: [S.claudeHandleTools],
      v: checked("Stop reasons tool_use, end_turn and refusal as used in the Claude tool-use docs, read on 2026-12-28."),
      answer: "Check `stop_reason` **before** reading the content:\n- `end_turn`: a normal finish; read the text blocks by type.\n- `tool_use`: run the tools and continue the loop.\n- `max_tokens`: the reply was cut. Don't show half a JSON object: raise the limit or ask for a shorter answer.\n- `refusal`: the model declined. Show a safe message or hand over to a person; don't retry the same request in a loop.\n\nWith OpenAI's Responses API, read `output_text` for text and look for `function_call` items; never assume the first item is the text." }),
  ],
};
