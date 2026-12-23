// AI-DevOps workbook: "Foundations" — the ML lifecycle and the three ops disciplines.
import type { PrepSection } from "../types";
import { S, checked, glossary, note, qa } from "./sources";

export const foundations: PrepSection = {
  slug: "foundations",
  title: "Foundations: the ML lifecycle, MLOps, LLMOps and AIOps",
  intro: "The vocabulary every later section uses. No runs here: definitions and the mental model you draw on a whiteboard.",
  items: [
    note("f01", { level: "Basic", title: "The ML lifecycle on one page", tags: ["lifecycle"],
      why: "Most interview questions in this field are \"where in the lifecycle does this go wrong, and who notices?\". Having the loop in your head lets you place any question on it.",
      body: [
        { md: "A model is software whose behaviour comes from **data** instead of only from code. That adds steps a normal release doesn't have, and the loop never ends, because the world the data describes keeps changing." },
        { table: { columns: ["Step", "What happens", "What the platform team provides"], rows: [
          ["1. Data", "Collect, clean, label, split into train / validation / test", "Storage, access control, versioned datasets, data checks"],
          ["2. Train", "Fit the model; try settings (hyperparameters)", "Compute (often GPUs), job queues, experiment tracking"],
          ["3. Evaluate", "Score on held-out data; compare with the current model", "Reproducible eval jobs, an eval gate in CI"],
          ["4. Register", "Store the model artefact with its metrics and lineage", "A model registry with versions and aliases"],
          ["5. Deploy", "Serve it (online API or batch); roll out gradually", "Model servers, autoscaling, canary/shadow routing"],
          ["6. Monitor", "Latency, errors, cost, and whether predictions are still good", "Metrics, traces, drift checks, feedback capture"],
          ["7. Retrain", "Back to step 1 when data or the business changes", "Schedules and triggers, the same pipeline again"],
        ] } },
        { md: "**Annotated example.** A ticket-routing model scored 92% accuracy at launch. Six months later the company adds a product line; tickets about it look like nothing in the training data, and accuracy on live tickets falls to 78%. Nothing crashed: latency and error rate are normal. Only step 6 (monitoring prediction quality, not just the service) catches it, and only step 7 (a retraining pipeline) fixes it." },
      ] }),
    qa("f02", { level: "Basic", title: "MLOps vs LLMOps vs AIOps", tags: ["terms"],
      answer: "**MLOps** runs models you build: data and training pipelines, experiment tracking, a model registry, serving (often KServe or a custom FastAPI service), and monitoring for drift. Typical tools: MLflow, Kubeflow, Argo Workflows, KServe.\n\n**LLMOps** runs applications on large language models, usually foundation models you don't train: prompt and model versioning, an LLM gateway (routing, rate limits, fallbacks), caching, offline and online evals, token cost and latency, safety filters. The \"model\" may be an API (hosted) or a server you run (vLLM, Ollama).\n\n**AIOps** applies ML to IT operations: anomaly detection on metrics, grouping alerts into incidents, log pattern mining, AI-drafted incident summaries. The customer is the on-call engineer.\n\nThey overlap on the platform: the same Kubernetes cluster, GPUs, observability stack and security rules. One sentence for the interview: \"MLOps ships models, LLMOps ships LLM features, AIOps uses models to run operations.\"" }),
    glossary("f03", { level: "Basic", title: "Terms you will hear in the first five minutes", tags: ["terms"],
      terms: [
        { term: "Model artefact", meaning: "The trained file(s): weights plus configuration (and often the tokenizer). What a registry stores and a server loads." },
        { term: "Inference", meaning: "Using a trained model to produce an output. \"Serving\" = running inference as a service." },
        { term: "Training vs fine-tuning", meaning: "Training learns weights from scratch; fine-tuning adjusts an existing model's weights on your data." },
        { term: "Parameters", meaning: "The learned numbers in a model. \"3B\" = about 3 billion; roughly sets memory needs." },
        { term: "Token", meaning: "The unit an LLM reads and writes: a word piece. Limits, speed and cost are counted in tokens." },
        { term: "Context window", meaning: "The most tokens (prompt + output) a model handles in one request." },
        { term: "Quantisation", meaning: "Storing weights with fewer bits (for example 4-bit) to cut memory and speed up CPU inference, at some quality cost." },
        { term: "Drift", meaning: "Live data (or the relationship between input and correct answer) moving away from what the model was trained on." },
        { term: "Eval", meaning: "A repeatable test of model quality on a fixed set of cases, used to compare versions." },
        { term: "Embedding", meaning: "A list of numbers representing the meaning of a text; used for search (RAG) and similarity." },
      ] }),
    qa("f04", { level: "Intermediate", title: "Training workloads vs inference workloads", tags: ["workloads", "gpu"],
      answer: "**Training** is a batch job: it runs for hours or days, wants many GPUs at once (often all-or-nothing: 8 GPUs or none), checkpoints its progress, and can wait in a queue. Platform needs: a batch queue with quotas (Kueue), gang scheduling, checkpoint storage, preemption rules.\n\n**Inference** is a service: it must answer within a latency target, scales with traffic, and pays for idle capacity. Platform needs: model servers, autoscaling on the right signal (queue depth, not CPU), fast model loading, and probes that understand slow starts.\n\nMixing them on one GPU pool without quotas is the classic mistake: a large training job takes every GPU and the production endpoint can't scale out." }),
    qa("f05", { level: "Intermediate", title: "What makes an ML release different from a code release?", tags: ["release"],
      answer: "Three extra inputs can change behaviour without a code change: **the data**, **the model weights** and, for LLM apps, **the prompt**. A release is reproducible only when all of them are pinned: code commit, dataset version (or snapshot id), model version or digest, prompt version, and the container image. Tests also change: besides unit tests you need data checks (schema, ranges, missing values) and an **eval gate** that blocks a model that is worse on agreed metrics ([lo02](/prep/ai-devops/llmops)). And \"it works\" is a statistic, not a yes/no: a new model can be better on average and worse for one group of users." }),
    qa("f06", { level: "Intermediate", title: "Online, batch and streaming inference", tags: ["serving"],
      answer: "**Online**: a request waits for the answer (chat, fraud check at checkout). Optimise latency; keep the model loaded; scale on concurrency. **Batch**: score a large table on a schedule (nightly churn scores). Optimise throughput and cost; run as a Job; spot or preemptible capacity is fine. **Streaming**: score events as they arrive on a queue (Kafka): latency in seconds, throughput steady. Interview tip: ask which one before designing anything. Many \"real-time\" requirements turn out to be \"fresh by tomorrow morning\", which is far cheaper as batch." }),
    qa("f07", { level: "Intermediate", title: "Who owns what in an AI team?", tags: ["roles"],
      answer: "A common split: **data scientists / ML engineers** own the model's quality (features, training, evals); **ML platform / MLOps engineers** own the paved road (pipelines, registry, serving, GPU scheduling, quotas); **SREs** own production reliability (SLOs, on-call, capacity); **security and governance** own the rules (data access, model licences, the AI Act inventory); **product** owns whether the feature is worth it. In smaller companies a single engineer often covers several. Say which of these you have done, and where you hand over: interviewers test whether you know where your job ends." }),
    qa("f08", { level: "Intermediate", title: "Where Kubernetes fits, and where it doesn't", tags: ["kubernetes"], sources: [S.kserve, S.kueueConcepts, S.dra],
      answer: "Kubernetes is the usual base for self-hosted AI: the same deployment, scaling and security model as other services, plus AI-specific add-ons: **device plugins / DRA** to expose GPUs, **Kueue** to queue batch and training jobs under quotas, **KServe** to serve models behind one API, and operators for training frameworks. It is not always right: a team calling a hosted LLM API needs a gateway and good observability, not a GPU cluster; a single nightly batch model may be simplest as a managed job service. Say what you'd pick and why, not \"Kubernetes for everything\".",
      v: checked("The roles of KServe, Kueue and DRA were read against their official documentation on 2026-12-23.") }),
  ],
};
