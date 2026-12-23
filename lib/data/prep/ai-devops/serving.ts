// AI-DevOps workbook: "Serving models on Kubernetes". Ollama and kind task
// code and outputs come from run records; vLLM and KServe are reviewed
// against their docs, not executed.
import type { PrepSection } from "../types";
import { GRANITE, S, checked, docTask, onceTask, qa } from "./sources";

export const serving: PrepSection = {
  slug: "serving",
  title: "Serving models on Kubernetes",
  intro: "Run a model as an API, read what it tells you about speed, and put it on Kubernetes with probes and limits that fit a model. The Ollama and kind tasks ran on a CPU-only laptop; vLLM and KServe are reviewed against their docs.",
  countLabel: "9 tasks, 5 questions",
  items: [
    onceTask("ollama", "sm01", {
      level: "Basic", title: "Pull the local model and check its licence", tags: ["ollama", "licence"],
      sources: [S.granite, S.graniteOllama, S.ollamaApi], reviewedAgainst: "the Ollama API docs",
      why: "Before a model goes anywhere near production you know three things about it: its size (memory), its quantisation (quality and speed), and its licence (whether you may use it). All three are readable from the server.",
      task: `Pull \`${GRANITE}\`, then print its size, parameter count and quantisation from \`/api/tags\`, and confirm the licence text that ships with the model.`,
      after: [{ md: "`Q4_K_M` is a 4-bit quantisation format (GGUF): about 2.2 GB on disk for a model the card calls 3B (3.7B counted by the runtime). Record the model name, its digest and the licence with every deployment, the same way you pin an image digest." }],
    }),
    onceTask("ollama", "sm02", {
      level: "Basic", title: "One request, and the timing fields", tags: ["ollama", "latency"],
      sources: [S.ollamaApi], reviewedAgainst: "the Ollama API docs",
      why: "Load time, prompt processing and output speed are three different costs with three different fixes. Dashboards and capacity plans start from exactly these fields.",
      task: "Ask the model one question through `/api/generate` with streaming off, then print the prompt and output token counts, load time, total time and output tokens per second.",
      after: [{ md: "**Read the answer critically:** it is wrong. A readiness probe that fails takes the pod out of the Service's endpoints; it never restarts the container (that is the **liveness** probe). A fluent, confident, wrong answer from a small model is the normal case, not the exception: never put model output into a runbook or a config without checking it.\n\nThe 16 s load is the first request paying to load 2.2 GB into memory; the next request skips it (task cc02). Durations come back in nanoseconds." }],
    }),
    onceTask("ollama", "sm03", {
      level: "Basic", title: "The same server through the OpenAI-compatible API", tags: ["ollama", "openai-api"],
      sources: [S.ollamaOpenai], reviewedAgainst: "the Ollama OpenAI-compatibility docs",
      why: "Gateways, SDKs and evaluation tools speak the Chat Completions format. A self-hosted server that speaks it too can be swapped in behind the same client code.",
      task: "Send a system and a user message to `/v1/chat/completions` and print the answer, `finish_reason` and token usage.",
      after: [{ md: "Again, judge the content: the first commands for CrashLoopBackOff are `kubectl describe pod` (events, exit code, last state) and `kubectl logs --previous` (the crashed container's log); the model's first command prints the image name instead. `reasoning_effort: \"none\"` is one of the request fields Ollama's compatibility layer accepts; here it keeps the reply short." }],
    }),
    onceTask("ollama", "sm04", {
      level: "Intermediate", title: "Structured output with a JSON schema, validated", tags: ["ollama", "structured-output"],
      sources: [S.ollamaApi], reviewedAgainst: "the Ollama API docs",
      why: "Pipelines can't parse prose. A schema makes the output parseable; a validator decides whether to trust it. Both are needed.",
      task: "Ask the model to classify an alert into `severity`, `component` and `likely_cause`, constrained by a JSON schema in `format`, then validate the result with jq before using it.",
      after: [{ md: "The JSON is valid, and the severity is still debatable: eight OOM kills in ten minutes would page most teams as high or critical. A schema guarantees shape, not judgement. Keep a human (or a rule) on decisions that matter, and log the model's output next to what was finally done." }],
    }),
    onceTask("ollama", "sm05", {
      level: "Basic", title: "The fallback model on a small laptop", tags: ["ollama", "qwen"],
      sources: [S.qwen, S.qwenOllama], reviewedAgainst: "the Ollama library page for qwen3.5",
      task: "Pull `qwen3.5:0.8b`, ask it the same readiness-probe question, and compare its size and speed with Granite.",
      after: [{ md: "Faster and smaller, and also wrong about restarts: smaller models are more often wrong, so measure quality on your own eval set before choosing one for a job ([lo02](/prep/ai-devops/llmops)). Use this model only when the 3B model doesn't fit in memory." }],
    }),
    onceTask("kind", "sm06", {
      level: "Intermediate", title: "Ollama on Kubernetes with probes that understand a model", tags: ["kubernetes", "probes", "ollama"],
      sources: [S.probes, S.resources], reviewedAgainst: "the Kubernetes probes and resource-management pages",
      why: "A model server that is \"up\" but has no model loaded answers every request with an error. The readiness probe must test the thing traffic needs: the model, not just the port.",
      task: "Deploy Ollama with a memory request and limit, a **startup probe** on `/api/version` and a **readiness probe** that passes only once the model is present, wait for the rollout, and send one request through the Service.",
      after: [{ md: "Three probes, three jobs: **startup** gives a slow starter time before the others begin; **readiness** decides whether the pod gets traffic; **liveness** restarts a stuck container. A liveness probe that runs a full generation is a classic mistake: under load it times out and Kubernetes kills healthy pods. Keep liveness cheap (`/api/version`) and put the model check in readiness." }],
    }),
    docTask("sm07", {
      level: "Intermediate", title: "vLLM's OpenAI-compatible server on CPU", tags: ["vllm", "openai-api"],
      sources: [S.vllmCpu, S.vllmServe],
      needs: "the vLLM CPU image (several GB) and a model download", docs: "vLLM CPU installation and online-serving pages",
      task: "Start vLLM's CPU image with a small instruct model, then list the models and check the health endpoints.",
      code: `docker run --rm -p 8000:8000 --shm-size=4g --security-opt seccomp=unconfined --cap-add SYS_NICE \\
  vllm/vllm-openai-cpu:v0.35.0 ibm-granite/granite-4.2-3b --dtype=bfloat16
# in another terminal
curl -s localhost:8000/v1/models | jq -r '.data[].id'
curl -s -o /dev/null -w '%{http_code}\\n' localhost:8000/health            # liveness
curl -s -o /dev/null -w '%{http_code}\\n' localhost:8000/health_generate   # readiness: 503 until it can generate`,
      expected: "The model id is listed; `/health` returns 200 as soon as the server is up, `/health_generate` returns 503 until the model can generate, then 200. The same `/v1/chat/completions` calls as sm03 work against port 8000. vLLM is built for GPU throughput; on CPU it is a way to learn its API and metrics, not to benchmark it.",
    }),
    docTask("sm08", {
      level: "Intermediate", title: "A KServe InferenceService for a classic model", tags: ["kserve"],
      sources: [S.kserveQuick, S.kservePredictive],
      needs: "a cluster with KServe 0.21 installed", docs: "KServe quickstart guide and \"first predictive InferenceService\" pages",
      task: "Serve the KServe example scikit-learn model from object storage with one `InferenceService` and call its predict endpoint.",
      lang: "yaml",
      code: `apiVersion: serving.kserve.io/v1beta1
kind: InferenceService
metadata:
  name: sklearn-iris
  namespace: kserve-test
spec:
  predictor:
    model:
      modelFormat:
        name: sklearn
      storageUri: gs://kfserving-examples/models/sklearn/1.0/model
      resources:
        requests: {cpu: 100m, memory: 512Mi}
        limits: {cpu: "1", memory: 1Gi}
# then: POST /v1/models/sklearn-iris:predict with {"instances": [[6.8, 2.8, 4.8, 1.4]]}`,
      expected: "KServe picks a serving runtime from `modelFormat`, downloads the model from `storageUri` with a storage initialiser, creates the Deployment and Service, and reports READY on `kubectl get inferenceservices`. You never write the Deployment yourself: that is the value of a serving platform. The quick start installs it with `kserve-standard-mode-full-install-with-manifests.sh` from the v0.21.0 release (Standard mode is the one KServe recommends for generative AI).",
    }),
    docTask("sm09", {
      level: "Advanced", title: "An LLM on KServe with the Hugging Face (vLLM) runtime", tags: ["kserve", "llm", "gpu"],
      sources: [S.kserveGenai],
      needs: "a GPU node and KServe 0.21", docs: "KServe \"first GenAI InferenceService\" page",
      task: "Serve a small instruct model from Hugging Face with KServe's Hugging Face runtime and call it with the OpenAI chat format.",
      lang: "yaml",
      code: `apiVersion: serving.kserve.io/v1beta1
kind: InferenceService
metadata:
  name: granite-llm
  namespace: kserve-test
spec:
  predictor:
    model:
      modelFormat:
        name: huggingface
      args:
        - --model_name=granite
      storageUri: hf://ibm-granite/granite-4.2-3b
      resources:
        requests: {cpu: "1", memory: 8Gi, nvidia.com/gpu: "1"}
        limits: {cpu: "2", memory: 12Gi, nvidia.com/gpu: "1"}
# then: POST http://<ingress>/openai/v1/chat/completions with Host: granite-llm-kserve-test.<domain>`,
      expected: "The runtime is KServe's Hugging Face runtime with a vLLM backend; it exposes OpenAI-compatible routes under `/openai/v1/`. The KServe example uses a smaller Qwen model; the memory figures here are our sizing for a 3B model in bfloat16 (about 7 GB of weights plus KV cache) and need checking on your GPU.",
    }),
    qa("sm10", { level: "Intermediate", title: "Ollama, vLLM or KServe?", tags: ["serving", "design"], sources: [S.ollamaFaq, S.vllmServe, S.kserve],
      answer: "**Ollama**: easiest way to run quantised models on a laptop or a small server, CPU or GPU; one model process per loaded model, modest concurrency (by default it handles one request at a time per model on most backends and queues the rest). Great for development, edge and internal tools. **vLLM**: a high-throughput inference engine for GPUs (continuous batching of many requests, efficient KV-cache memory), OpenAI-compatible API, Prometheus metrics; the usual choice for serving an open model to many users. **KServe**: not an engine but a Kubernetes **serving platform**: one `InferenceService` API for many runtimes (scikit-learn, XGBoost, Hugging Face/vLLM...), with autoscaling, canary rollout and storage initialisers. Common production stack: KServe (or your own Deployments) running vLLM on GPUs, Ollama for local development.",
      v: checked("Read against the Ollama FAQ (OLLAMA_NUM_PARALLEL default), vLLM online-serving docs and the KServe documentation on 2026-12-23.") }),
    qa("sm11", { level: "Intermediate", title: "Probes for model servers", tags: ["probes", "kubernetes"], sources: [S.probes, S.vllmServe],
      answer: "Model servers are slow starters (minutes to download and load weights) and can be alive but unable to serve. So: a **startup probe** with a generous budget (`failureThreshold × periodSeconds` longer than the worst load time) so liveness doesn't kill a pod that is still loading; a **readiness probe** that checks the model can serve (vLLM's `/health_generate`, a model-list check for Ollama as in sm06); a **liveness probe** that is cheap (vLLM `/health`, Ollama `/api/version`) with a timeout above your worst GC/compile pause. Never run a full generation in liveness: under load it times out and restarts healthy pods, which makes the overload worse.",
      v: checked("Read against the Kubernetes probes page and vLLM's online-serving page (/health, /health_generate) on 2026-12-23.") }),
    qa("sm12", { level: "Advanced", title: "Autoscaling LLM servers: why not CPU?", tags: ["autoscaling", "hpa", "keda"], sources: [S.hpa, S.kserveAutoscale, S.vllmMetrics],
      answer: "On a GPU server the CPU sits mostly idle while the GPU does the work, and memory is reserved up front for the KV cache, so CPU and memory don't track load. Scale on what the server reports instead: **requests running and waiting** (`vllm:num_requests_running`, `vllm:num_requests_waiting`), KV-cache usage (`vllm:kv_cache_usage_perc`) or time to first token. KServe's docs show KEDA scaling a vLLM predictor on `vllm:num_requests_running`; plain Kubernetes can do the same through the HPA with a custom-metrics adapter. Two cautions: new replicas take minutes to load the model, so scale earlier than for a web service and keep a minimum warm; and scale-to-zero trades cost for a cold start every time traffic returns.",
      v: checked("Metric names read on vLLM's production-metrics page; the KEDA example and the 300-second scale-to-zero delay on KServe's generative-inference autoscaling page, 2026-12-23.") }),
    qa("sm13", { level: "Intermediate", title: "Where do the model weights live?", tags: ["storage", "images"],
      answer: "Three patterns. **Baked into the image**: simple and versioned with the image digest, but images of several GB slow every pull and every node scale-up. **Downloaded at start** (KServe's storage initialiser, `hf://` or `s3://` URIs): images stay small; start-up depends on the storage and network, so cache on the node or a shared volume. **Shared volume / node cache** (a PVC, or a hostPath as in sm06): fastest restarts; you must manage versions and clean-up. In production pin the model by version or checksum whichever way you load it, and never pull \"latest\" at start-up: a silent model change is a production change." }),
    qa("sm14", { level: "Intermediate", title: "Quantisation and model formats", tags: ["quantisation", "gguf"], sources: [S.graniteOllama],
      answer: "Weights are stored at a precision: 16-bit (bfloat16, the usual training/serving format on GPUs), 8-bit, or 4-bit. Fewer bits = less memory and, on CPUs, more speed, with some loss of quality that you measure on your eval set, not assume. Formats: **safetensors** (the common Hugging Face format, used by vLLM), **GGUF** (one file with quantised weights, used by llama.cpp and Ollama; `Q4_K_M` in sm01 is one GGUF quantisation level). Rule of thumb for memory: parameters × bytes per weight, plus room for the KV cache, which grows with context length and concurrent requests: a 3B model is about 6 GB in 16-bit and about 2 GB in 4-bit, before the cache." }),
  ],
};
