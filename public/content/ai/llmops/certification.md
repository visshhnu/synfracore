# LLMOps Certification Guide

_Last checked: 23 Dec 2026 against the official pages named below. Exam details and prices change; recheck them before you book anything._

## Why This Exists (The Hook)

**LLMOps** (large-language-model operations) is the work of running language models in production: choosing a model, serving it, testing its answers, releasing changes safely, watching it in production, and keeping its cost under control. It grew out of **MLOps**, the same discipline for classic machine-learning models.

There is no single, widely recognised "LLMOps certificate". When we checked on 23 Dec 2026 we found none. What exists is:

- cloud **machine-learning certifications**, which cover parts of the job: serving, pipelines and monitoring on one vendor's platform;
- free **courses**, which teach the LLM-specific parts: evaluation, prompt versioning and tracing.

This page shows which credential covers which part, and the skills that interviews test either way.

**Analogy** — A driving licence proves you know the rules and can control a car. It does not prove you can run a delivery fleet: routes, maintenance schedules, fuel budgets, and what to do when a van breaks down at night. A cloud ML certification is the licence. LLMOps is running the fleet.

## The LLMOps Loop

Every LLMOps task on this page fits into one loop. A change (a new model, a new prompt, new documents for retrieval) goes all the way round before it reaches users, and production data feeds the next change.

```flow
{
  "layout": "flow",
  "steps": [
    { "label": "Choose", "sublabel": "Model + prompt, priced per token", "color": "slate" },
    { "label": "Serve", "sublabel": "Managed API or self-hosted (vLLM)", "color": "blue" },
    { "label": "Evaluate", "sublabel": "Golden dataset, LLM-as-judge", "color": "purple" },
    { "label": "Release", "sublabel": "Gate on eval scores, canary a small share", "color": "amber" },
    { "label": "Monitor", "sublabel": "Latency, cost, quality, user feedback", "color": "green" }
  ]
}
```

Three terms from the diagram:
- **Golden dataset:** a fixed set of real questions with known good answers. Every change is scored against it.
- **LLM-as-judge:** a strong model grades answers against a rubric, for open-ended answers where exact matching can't work.
- **Canary:** a release that sends a small share of live traffic to the new version first and compares its metrics with the old one.

## Certifications and Courses

| Credential | Provider | Cost | What it covers |
|---|---|---|---|
| **Professional Machine Learning Engineer** | Google Cloud | $200 plus tax | Serving and scaling models, ML pipelines, monitoring and generative AI on Vertex AI. 2 hours, 50–60 questions (Google Cloud exam page, read 2026-12-28) |
| **AWS Certified Machine Learning Engineer – Associate (MLA-C01)** | AWS | Check the official site | Deploying, running and monitoring ML workloads on SageMaker AI. 65 questions, 130 minutes |
| **DeepLearning.AI short courses (LLMOps, evaluation)** | DeepLearning.AI | Check deeplearning.ai for current terms | LLM pipelines and evaluation, hands-on notebooks |
| **MLOps Zoomcamp** | DataTalks.Club | Check datatalks.club for current terms | Classic MLOps end to end: tracking, orchestration, deployment, monitoring |

Sources, read 2026-12-23:
- **Google Professional Machine Learning Engineer:** cloud.google.com.
- **AWS MLA-C01:** aws.amazon.com.
    - MLA-C01 is being updated. AWS's page (read 2026-12-28) names the updated exam two ways: **ME1-C02** (Updated – Beta) in its exam table, and **MLA-C02** in its notice ("MLA-C01 is available through January 13, 2027 until the general availability of MLA-C02") and its beta registration button. Check the code on the AWS page when you book.
  - The same page says the last day to take MLA-C01 in all languages is January 13, 2027. A key-dates list on the page still shows September 28, 2026 for English, but the notice and exam text give January 13, 2027. Check the AWS page before booking.
- **AWS Certified Machine Learning – Specialty (MLS-C01):** retired. The last day to take it was March 31, 2026, and AWS recommends the Machine Learning Engineer – Associate instead. Older guides still list it as current.

## Annotated Example: Serve an Open Model and Call It

Self-hosting is the part of LLMOps that the managed APIs hide. **vLLM** is an open-source server that runs a model on your own GPU. It exposes the same HTTP interface as OpenAI's API, so existing client code works unchanged. The commands below follow the vLLM docs (read 2026-12-23). They need an NVIDIA GPU, so they were reviewed against the docs, not executed by the SynfraCore team.

```bash
pip install vllm
vllm serve mistralai/Mistral-7B-Instruct-v0.3 --port 8000 --api-key token-abc123
#  │      │                                   │           └─ clients must send this key on /v1/... requests
#  │      │                                   └─ port the HTTP server listens on
#  │      └─ Hugging Face model name (downloaded on first run)
#  └─ "vllm serve" starts the OpenAI-compatible server
```

```python
from openai import OpenAI

# Same OpenAI client library, pointed at your own server instead of OpenAI's
client = OpenAI(base_url="http://localhost:8000/v1", api_key="token-abc123")

response = client.chat.completions.create(
    model="mistralai/Mistral-7B-Instruct-v0.3",   # must match the served model name
    messages=[{"role": "user", "content": "Explain a Kubernetes Pod in one sentence."}],
)
print(response.choices[0].message.content)
print(response.usage)   # token counts: the numbers your cost dashboard is built on
```

What this teaches: swapping between a managed API and a self-hosted model can be a one-line change (`base_url`). That is why teams can test a self-hosted model against a managed one before committing to either.

**Fine-tuning with LoRA**, annotated. **LoRA** (Low-Rank Adaptation) trains two small matrices next to a frozen weight matrix instead of changing the whole matrix:

```python
from peft import LoraConfig, get_peft_model, TaskType

lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,          # next-token prediction (chat/completion models)
    r=16,                                  # rank: size of the small matrices (8–64 is common)
    lora_alpha=32,                         # scaling factor, often 2 × r
    target_modules=["q_proj", "v_proj"],   # which weight matrices get adapters
    lora_dropout=0.05,
)
peft_model = get_peft_model(base_model, lora_config)
peft_model.print_trainable_parameters()    # prints trainable vs total parameters
```

- **Trainable numbers per adapted matrix:** r × (d_in + d_out).
- **Example:** r = 16 on a 4096 × 4096 projection trains 16 × 8,192 = 131,072 numbers. The full matrix has 16,777,216, so LoRA trains under 1% of it.

**Try it (2 minutes)** — Do this on paper, no code. A support bot handles 50,000 requests a day. Each request is about 800 input tokens and 200 output tokens. Prices per 1M tokens are from the Claude models overview (platform.claude.com, read 2026-12-23):
- Claude Haiku 5.5: $0.10 input, $0.50 output (prompts up to 100,000 tokens; platform.claude.com pricing page, read 2026-12-28).
- Claude Sonnet 5.6: $2 input, $10 output (platform.claude.com pricing page, read 2026-12-28).

Work out the daily cost on each model. Then answer: what would you need to see from an evaluation before you moved the bot to the cheaper model?

<details>
<summary>Answer</summary>

- **Haiku 5.5:** 50,000 × (800 × $0.10 + 200 × $0.50) ÷ 1,000,000 = 50,000 × $0.00018 = **$9 a day** (worked example).
- **Sonnet 5.6:** 50,000 × (800 × $2 + 200 × $10) ÷ 1,000,000 = 50,000 × $0.0036 = **$180 a day** (worked example).

The saving in this worked example is about $171 a day. It only counts if quality holds. Run both models on the same golden dataset of real support questions with known good answers. Compare the scores, then send a small share of live traffic to the cheaper model before switching fully. That is the Evaluate → Release part of the loop.

</details>

## LLMOps vs Traditional MLOps

```
TRADITIONAL MLOPS          LLMOPS ADDITIONS
─────────────────────────────────────────────────────────────────
Model versioning (MLflow)  + Prompt versioning (LangSmith, Langfuse)
Training pipeline          + Fine-tuning pipeline (LoRA/PEFT)
Model registry             + Foundation model selection & eval
Serving (Triton/TorchServe)+ LLM serving (vLLM, SGLang, Ollama)
Monitoring (accuracy)      + Hallucination rate, token cost, latency
A/B testing                + Prompt A/B testing
Feature store              + Vector store / RAG knowledge base
Data versioning (DVC)      + RAG document versioning
```

## LLMOps Stack Reference

```
SERVING:
  vLLM:         GPU server, PagedAttention, OpenAI-compatible API ("vllm serve")
  SGLang:       another high-throughput open-source server
  Ollama:       local/edge, runs quantised models on CPU or GPU
  Managed APIs: OpenAI, Anthropic, Bedrock, Vertex AI (no infra, pay per token)
  (Hugging Face TGI is in maintenance mode, its repository archived on
   Mar 21, 2026; its README recommends vLLM or SGLang instead)

FINE-TUNING:
  LoRA:         train small adapter matrices, keep the base model frozen
  QLoRA:        4-bit quantised base + LoRA = fits on a single consumer GPU
  PEFT library: Hugging Face library for parameter-efficient methods
  TRL:          supervised fine-tuning + preference tuning (DPO) tooling

EVALUATION:
  RAGAS:        RAG-specific: faithfulness, context recall, answer relevancy
  LLM-as-judge: a strong model scores open-ended answers against a rubric
  Promptfoo:    CLI-based LLM evaluation

MONITORING / TRACING:
  LangSmith, Langfuse (open source), Arize, Datadog LLM Observability

EXPERIMENTS:
  MLflow, Weights & Biases, Comet
```

## Production Deployment Checklist

```
SERVING:
  Define SLA: latency (p50/p95/p99) + availability (e.g. 99.9%)
  Rate limiting per user/tenant
  Token budget enforcement (prevent runaway costs)
  Fallback to another model when the primary fails

QUALITY GATES:
  Automated eval on a golden dataset before every deployment
  Regression test: a new prompt/model must not score worse on the existing set
  Canary: route a small share of traffic to the new version, compare metrics

MONITORING METRICS:
  TTFT (time to first token) | time between tokens
  Cost per request and per endpoint
  Quality: eval scores, hallucination rate (RAGAS / LLM-judge pipeline)
  User signals: thumbs up/down, follow-up questions
```

## Revision Notes
```
LLMOPS = MLOPS + prompt management, RAG pipelines, token cost tracking,
         hallucination monitoring, LLM-as-judge evaluation

THE LOOP: Choose → Serve → Evaluate → Release → Monitor → (next change)

RAG vs FINE-TUNING:
  RAG when: knowledge changes often, answers need citations
  Fine-tune when: consistent style/format, domain vocabulary
  Both: fine-tuned model + RAG for fresh knowledge

LORA: trains r × (d_in + d_out) numbers per adapted matrix, base frozen
VLLM: "vllm serve <model>" → OpenAI-compatible API; swap clients via base_url
      PagedAttention = efficient KV-cache memory → higher throughput
      (check vLLM's current benchmarks for numbers; they change by release)

CERTS (checked 2026-12-23): no LLMOps-specific cert found;
  Google PMLE $200 plus tax (read 2026-12-28) | AWS MLA-C01 and its updated beta (ME1-C02 / MLA-C02 on AWS's page): check the exam format and fee on the official site
  AWS ML – Specialty (MLS-C01): retired, last exam Mar 31, 2026
```
