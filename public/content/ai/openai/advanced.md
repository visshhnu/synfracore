# OpenAI — Advanced + Cheatsheet + Interview

## Fine-Tuning

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
# Fine-tune a model that OpenAI lists as fine-tunable (check the fine-tuning guide:
# the old defaults gpt-3.5-turbo and gpt-4o-mini shut down Oct 23, 2026 and Jan 14, 2027)
# Use when: consistent style/format, specialized domain, Claude/GPT differences

# 1. Prepare training data (JSONL format)
import json
training_data = [
    {
        "messages": [
            {"role": "system", "content": "You are a DevOps expert."},
            {"role": "user", "content": "What is a DaemonSet?"},
            {"role": "assistant", "content": "A DaemonSet ensures one pod runs on every node..."}
        ]
    },
    # Add 50-100+ examples for best results
]

with open("training.jsonl", "w") as f:
    for item in training_data:
        f.write(json.dumps(item) + "\n")

# 2. Upload training file
file = client.files.create(file=open("training.jsonl", "rb"), purpose="fine-tune")

# 3. Create fine-tuning job
job = client.fine_tuning.jobs.create(
    training_file=file.id,
    model=OPENAI_MODEL,
    hyperparameters={"n_epochs": 3}
)

# 4. Monitor progress
import time
while True:
    job = client.fine_tuning.jobs.retrieve(job.id)
    print(f"Status: {job.status}")
    if job.status in ["succeeded", "failed"]:
        break
    time.sleep(30)

# 5. Use fine-tuned model
response = client.chat.completions.create(
    model=job.fine_tuned_model,
    messages=[{"role": "user", "content": "Explain pod scheduling"}]
)
```

## OpenAI Cheatsheet + Interview

```python
# ── MODELS QUICK REFERENCE ────────────────────────────────
# OpenAI generally offers a few model families that trade off speed/cost
# against reasoning depth and multimodal capability. Check your provider's
# current model list and benchmarks before picking one — names, pricing,
# and which model is "recommended default" all change over time.

# ── API PATTERNS ──────────────────────────────────────────
# reasoning_effort: none | low | medium (default) | high | xhigh | max — how long
#                   a GPT-6 model thinks (gpt-6.3-astra has no "none")
# max_completion_tokens: hard limit on output, reasoning tokens included
#                   (max_tokens is deprecated; some reasoning models reject it)
# temperature / top_p: sampling controls from non-reasoning models; with GPT-6
#                   at its default effort, omit them (a custom value can be rejected)
# Sources: developers.openai.com Chat Completions reference + reasoning guide,
#          read 2026-12-23

# ── KEY INTERVIEW QUESTIONS ───────────────────────────────
# What is the difference between a standard chat model and a reasoning model?
# Standard model: generates the answer tokens directly
# Reasoning model: spends hidden reasoning tokens before answering — much better
#     at multi-step reasoning, math, coding problems but slower and costlier.
#     OpenAI's current GPT-6 models are all reasoning models: you set the depth
#     with reasoning effort (gpt-6-luna and gpt-6.1-terra also offer "none")

# When would you fine-tune vs use RAG?
# RAG: Dynamic data that changes, need source attribution, privacy concerns
# Fine-tune: Consistent output format, brand voice, specialized terminology
#            that the base model doesn't know, latency-critical (no retrieval step)

# What is the context window limit in practice?
# 128K tokens ≈ 100K words ≈ a full novel
# But: performance degrades for info in the middle of very long contexts
# Best practice: put most important info at start and end of context
# Use RAG to avoid stuffing everything into context
```
