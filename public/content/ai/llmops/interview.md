# LLMOps Interview Questions

## Core Concepts

**Q: What is LLMOps?**

LLMOps = operations practices for deploying, monitoring, and maintaining LLM applications in production. Differs from MLOps: pre-trained models, per-token cost, subjective quality evaluation, time-to-first-token latency.

**Q: LLM evaluation**

```python
from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy, context_recall

# Offline: RAGAS evaluation
result = evaluate(dataset, metrics=[faithfulness, answer_relevancy, context_recall])
# faithfulness: 0.94 | answer_relevancy: 0.87 | context_recall: 0.91

# Online: LLM-as-judge for production sampling
# Human feedback: thumbs up/down -> evaluation dataset
```

**Q: LLM serving options**

```bash
# vLLM — open-source models, production grade
python -m vllm.entrypoints.openai.api_server \
  --model meta-llama/Meta-Llama-3-8B-Instruct \
  --tensor-parallel-size 2
# PagedAttention improves throughput over naive serving — check vLLM's
# current benchmarks for actual numbers, since they shift across releases

# Managed: OpenAI API, Anthropic, AWS Bedrock, Azure OpenAI
# Local dev: Ollama (quantised models on CPU)
```

**Q: Fine-tuning — when?**

Use when: consistent output format needed, domain tone, RAG failing.
NOT for: new facts (use RAG), if system prompt works, data < 1000 examples.

```python
from peft import LoraConfig, get_peft_model
# QLoRA: 4-bit + LoRA adapters = 0.1% parameters, single GPU
lora_config = LoraConfig(r=64, target_modules=["q_proj", "v_proj"])
model = get_peft_model(quantised_model, lora_config)
```

**Key metrics:** TTFT (latency), TPS (throughput), cost/request, faithfulness score, user thumbs rate.

Tooling: LangSmith, Langfuse, Arize Phoenix. Treat prompts as code — version in Git.

**Q: What does "eval-gated deployment" mean, and why is it stronger than just running evals manually before a release?**

An eval-gated deployment runs the golden set against a new version automatically, as part of the deploy pipeline itself, and blocks the deploy if the score drops below a threshold — the same way a failing unit test blocks a merge. Running evals manually before a release depends on someone remembering to do it, which is exactly the step that gets skipped under deadline pressure, right when a regression is most likely to slip through.

**Q: What are "spans" in LLM tracing, and what three metrics should be captured on each one?**

A span is one step in a request's trip through the pipeline — a retrieval call, a model call, a tool call — recording its own duration, inputs, outputs, and any error, nested under the overall request. The three worth capturing on every span: latency (how long that step took), token usage (for any model call), and cost (derived from token usage and current pricing, never hard-coded). Per-span metrics let a slow or wrong response be traced to the specific step responsible, instead of just knowing the overall request was slow.

**Q: A system's quality has drifted downward over a month with no deploy on your end. What's the likely cause, and how would you confirm it?**

A silent provider-side model update, a slowly shifting user population, or a growing/stale document index are the usual causes of drift with no corresponding change on your end. Confirm by re-running the golden set against the exact same prompt/model configuration used at launch — if the score itself has moved, that points at the model or retrieval index rather than at changing traffic patterns.

**Q: Why does a trace log need its own data-privacy treatment, separate from the original request?**

A trace log is a second copy of whatever was in the original prompt and response — including any PII it contained. Treating it as exempt from redaction and retention rules because it's "just for debugging" is how a debugging tool becomes a compliance gap. Redact PII before logging, set an explicit retention window, and actually enforce deletion after it expires, rather than letting "temporary" logs accumulate indefinitely.

**Q: What's the difference between a shadow deployment and a canary deployment?**

A shadow deployment runs the new version on real traffic in parallel with the live version, but never shows its output to users — only logs it for comparison, so there's zero user-facing risk. A canary deployment actually shows the new version to a small, real percentage of traffic, catching real user-facing problems on a small enough slice that a bad outcome affects few people. The usual order is shadow first (zero exposure), then canary (small exposure), then a full rollout — each stage catches something the previous one couldn't.

**Q: During an active incident with an LLM feature, should you focus on fixing the root cause or rolling back first?**

Roll back first. The immediate mitigation for almost any LLM incident — a cost spike, a quality drop, elevated errors — is reverting to the last known-good prompt/model version, which prompt versioning is what makes possible on short notice. Diagnosing and fixing forward while users are actively affected is strictly worse than stopping the bleeding first and investigating the actual root cause afterward, with a written incident review once it's resolved.

**Q: What's the risk of logging raw total spend without breaking it down by user or feature?**

A flat total tells you spend is high but gives no way to act on it — a per-user and per-feature breakdown (tagging every recorded cost with who/what caused it) is what actually tells you where to cut, whether that's a single abusive user, a specific feature routing to an unnecessarily expensive model, or a retry loop burning tokens with no cap.

**Q: Why does an A/B test on a prompt change still matter if the new version already passed the golden set?**

The golden set only confirms the new version didn't regress on cases someone already thought to test. An A/B test exposes the new version to real, varied production traffic — which almost always includes inputs the golden set never anticipated — so it catches a different class of problem than the golden set can.

## Revision Notes
```
LLMOPS: Deploy + Monitor + Evaluate LLM apps
vs MLOps: per-token cost | subjective eval | TTFT matters

EVALUATION:
Offline: RAGAS (faithfulness=no hallucination, relevancy, recall)
Online: LLM-as-judge + human feedback

SERVING: vLLM (PagedAttention) | Managed APIs | Ollama (local)
FINE-TUNING: LoRA/QLoRA (0.1% params, single GPU)
Use for format/tone — NOT for new facts (use RAG instead)

MONITORING: TTFT + TPS + cost + faithfulness + refusal rate
Prompt versioning in Git | A/B test prompt changes
```
