# LLM Engineering Fundamentals

## What LLM Engineers Build
LLM engineers build production applications on top of Large Language Models. The core work is not training models — it is building reliable, fast, cost-effective pipelines that use pre-trained models via API.

## From Prompting to Context Engineering

**One-line idea:** Prompting is writing one good instruction; context engineering is deciding, deliberately, everything else that goes into the context window alongside it — and in a real application, that's most of what determines quality.

**Everyday comparison:** A great question to a consultant still gets a weak answer if you hand them the wrong background documents, too many irrelevant ones, or none at all. The question (the prompt) matters, but what you put in front of them before asking it usually matters more.

:::simple
**One-line idea:** A production prompt is rarely just "the instruction" — it's an assembly of several pieces, each one a separate thing to get right.

| Piece | What it contributes |
|---|---|
| System instructions | Role, tone, constraints that apply to every turn |
| Retrieved context | Facts pulled in for this specific question (see `ai/rag`) |
| Conversation history | What's been said so far — summarized or pruned once it gets long |
| Tool results | Output from an earlier tool call, if any (see `ai/ai-agents`) |
| The actual user question | What's being asked right now |

**Try it in 2 minutes:** A support bot's answers have started citing outdated refund policy numbers from three versions ago. The system prompt hasn't changed. What's the likely context-engineering problem?

**Answer:** The retrieved-context piece, not the system prompt — likely a stale document in the retrieval index (see `ai/rag`'s re-indexing section) feeding old numbers into the context window every time, regardless of how good the instruction wording is.

**Common mistake + fix:** Tuning prompt wording for hours when the actual problem is what's being fed into context. Fix: check what's actually in the context window for a failing case before assuming the instruction itself needs rewording.

**Memory line:** A weak answer is a context-engineering bug as often as it's a prompt-wording bug — check what's in the window, not just what the instruction says.
:::

## Structured Outputs: JSON Schema, Validation, Retries

**One-line idea:** Asking a model to "return JSON" in plain English gets you JSON most of the time; a schema-constrained structured-output call gets you JSON that actually matches your schema, every time.

```python
import os, json
from pydantic import BaseModel
from openai import OpenAI

OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
client = OpenAI()

class TicketTriage(BaseModel):
    category: str
    priority: str
    summary: str

def triage_ticket(ticket_text: str, max_retries: int = 2) -> TicketTriage:
    for attempt in range(max_retries + 1):
        response = client.responses.parse(
            model=OPENAI_MODEL,
            input=[{"role": "user", "content": f"Triage this support ticket: {ticket_text}"}],
            text_format=TicketTriage,
        )
        parsed = response.output_parsed
        if parsed is not None:
            return parsed
        # A refusal or a parse failure on this attempt — retry, don't crash
    raise ValueError(f"Failed to get a valid structured response after {max_retries + 1} attempts")
```

**Common mistake + fix:** Asking for JSON in the prompt text and parsing it with `json.loads()`, with no fallback when the model wraps the JSON in explanatory prose or gets a field name slightly wrong. Fix: use the provider's schema-constrained structured-output mode (shown above) when it's available, and always keep a retry path for the rare case it still comes back empty or invalid — never let one malformed response crash a whole pipeline.

**Memory line:** "Return JSON" is a request. A schema-constrained structured-output call is a guarantee — use the guarantee whenever the API offers one.

## Core API Interaction Pattern
```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from openai import OpenAI
client = OpenAI()

response = client.chat.completions.create(
    model=OPENAI_MODEL,
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Explain PDGM home health coding in 3 bullet points."}
    ],
    reasoning_effort="low",  # GPT-6 models are reasoning models: set effort, not temperature/top_p
    max_completion_tokens=25000,  # limit includes reasoning tokens; OpenAI's reasoning guide suggests reserving 25,000
)
answer = response.choices[0].message.content
# Track token counts, not a hard-coded price — rates change by model and
# over time; look up current per-token pricing from your provider's docs
# (or your own billing config) when you need an actual dollar figure.
input_tokens = response.usage.prompt_tokens
output_tokens = response.usage.completion_tokens
```

## Tool Calling, Briefly

**One-line idea:** Tool calling is how a model asks your code to go do something and report back — the model never runs the tool itself, it only describes which one to call and with what arguments.

```python
tools = [{
    "type": "function",
    "function": {
        "name": "get_order_status",
        "description": "Look up the current status of a customer order by ID",
        "parameters": {
            "type": "object",
            "properties": {"order_id": {"type": "string"}},
            "required": ["order_id"],
        },
    },
}]
```

This is the foundation a full agent loop builds on top of (deciding which tools to call, when to stop, how to handle a failed call) — see [`ai/ai-agents`](/academies/ai/ai-agents/fundamentals) for that fuller loop, rather than duplicating it here.

**Memory line:** The model picks the tool and the arguments. Your code is still the one that actually runs it.

## Key Parameters
| Parameter | What It Does | Good Defaults |
|-----------|-------------|--------------|
| temperature | Randomness (0=least random, not guaranteed identical; the Claude API removed it in API version 2026-10-21) | 0.2 for facts, 0.7 for creative |
| max_tokens | Max output length | 500-2000 depending on task |
| top_p | Alternative sampling | Usually leave at 1.0 |
| frequency_penalty | Reduce repetition | 0.3-0.5 for long outputs |

## Tokens — What They Are

**One-line idea:** A token is the actual unit a model reads and bills by — not a word, not a character, and the difference matters once you're estimating cost or fitting text into a context window.

**Everyday comparison:** Word count is how a human skims a document's length. Token count is how the model's meter actually runs — the two track each other loosely but aren't the same measurement, the way a car's odometer and its fuel gauge both describe the trip but aren't interchangeable.

One token is roughly 0.75 words for English text, though this varies by language and content (code and non-English text often tokenize less efficiently). Count tokens before sending a request, so you can budget context-window space and estimate relative cost without guessing:

```python
import os
import tiktoken

OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
enc = tiktoken.encoding_for_model(OPENAI_MODEL)
count = len(enc.encode(your_text))
```

**Common mistake + fix:** Estimating token count from word count alone when deciding whether a prompt fits a context window. Fix: actually count tokens with the tokenizer above (or your provider's equivalent) before assuming a prompt fits — the 0.75 ratio is a rough average, not a guarantee for any specific piece of text.

## Prompt Template Pattern
```python
def build_prompt(context: str, question: str, role: str = "assistant") -> str:
    return f"""You are a {role}.

Use ONLY the context below to answer. If the answer is not in the context, say "I don't know."

Context:
{context}

Question: {question}

Answer:"""
```

## RAG — Retrieval Augmented Generation
The most important pattern in LLM engineering. Instead of relying on the model's training data, you retrieve relevant documents first and include them in the prompt.

```
User question → Embed question → Search vector DB → Retrieve top-K chunks
→ Add chunks to prompt → LLM answers from retrieved context
```

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
# Simple RAG example
from openai import OpenAI
client = OpenAI()

def embed(text):
    return client.embeddings.create(
        model="text-embedding-3-small", input=text
    ).data[0].embedding

def rag_query(question, vectordb):
    q_emb = embed(question)
    chunks = vectordb.search(q_emb, top_k=5)
    context = "\n\n".join(c.text for c in chunks)
    prompt = build_prompt(context, question)
    return client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=[{"role": "user", "content": prompt}]
    ).choices[0].message.content
```

## Basic Evaluation

**One-line idea:** "It looked right when I read a few outputs" isn't evaluation — a repeatable check against the same set of inputs every time is. See [`ai/ai-evals`](/academies/ai/ai-evals/fundamentals) for the full treatment; the three checks below are the minimum before shipping anything RAG-based.

Always measure your RAG before shipping:
- **Faithfulness**: Does the answer match the retrieved context?
- **Relevancy**: Does the answer address the question?
- **Groundedness**: No hallucinated facts?

```python
# Simple faithfulness check
def check_faithfulness(answer, context, llm):
    verdict = llm.invoke(
        f"Does this answer only use information from the context? "
        f"Context: {context} Answer: {answer}. "
        f"Reply YES or NO and why."
    )
    return verdict
```

## Chunking — Splitting Documents
How you split documents affects RAG quality significantly.

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=512,        # tokens per chunk
    chunk_overlap=50,      # overlap to preserve context
    separators=["\n\n", "\n", ".", " "]
)
chunks = splitter.split_documents(documents)
```

**Common mistake + fix:** Using one fixed chunk size for every document type. Fix: technical docs and legal/compliance text usually need larger chunks since context matters more there; short FAQ-style content works fine with smaller ones — see `ai/rag`'s Fundamentals page for the full chunking trade-off.

## First 30-Day Learning Path
1. Week 1: OpenAI/Anthropic API basics, prompt engineering fundamentals
2. Week 2: Build a simple RAG pipeline with LangChain + Chroma
3. Week 3: Evaluation metrics, cost optimisation, streaming
4. Week 4: Deploy a real endpoint, add monitoring with LangSmith
