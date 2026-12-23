// AI-DevOps workbook: the one-hour plan and the practice setup (Ollama,
// MLflow, kind, Python), all CPU only.
import type { PrepSection } from "../types";
import { GRANITE, QWEN, S, checked, note } from "./sources";

const B = "/prep/ai-devops";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: "Interview tomorrow? Use this page. More time? Start with the [3-week plan](/prep/ai-devops/study-plan) and come back here the evening before.",
  items: [
    note("plan-1h", {
      level: "Intermediate", title: "One hour before the interview, and the practice setup", tags: ["plan", "setup", "ollama"],
      sources: [S.granite, S.graniteOllama, S.qwen, S.ollamaFaq, S.mlflowReleases, S.kind], volatile: true,
      v: checked("The model tags and licences, the Ollama defaults, the MLflow image and the kind setup were read against their official pages on 2026-12-23."),
      body: [
        { table: { columns: ["Minutes", "Do this", "Where"], rows: [
          ["0–10", "Say your introduction and one AI-in-production story aloud, twice", `[HR round](${B}/hr-round): h01, h03`],
          ["10–20", "MLOps vs LLMOps vs AIOps in one minute each; the ML lifecycle on a whiteboard", `[Foundations](${B}/foundations): f01, f02`],
          ["20–30", "Serving a model on Kubernetes: probes, memory, why HPA on CPU is wrong for LLMs", `[Serving](${B}/serving): sm06, sm11, sm12`],
          ["30–40", "One troubleshooting story: OOMKilled model pod, or a GPU pod stuck Pending", `[Troubleshooting](${B}/troubleshooting): t01, t03`],
          ["40–50", "LLM metrics: TTFT, tokens per second, queue depth, cost per request; one eval gate", `[Observability](${B}/observability): ob04; [LLMOps](${B}/llmops): lo02`],
          ["50–60", "Prompt injection and agent permissions; two questions for the interviewer", `[Security](${B}/security-governance): sg04; [HR round](${B}/hr-round): h08`],
        ] } },
        { md: `**The practice setup.** You need Docker and about 6 GB of free disk. No GPU, no cloud account and no paid API are needed for any task marked as run. The local model is **IBM Granite 4.2 3B** (\`${GRANITE}\`, Apache-2.0 on its model card); on a laptop with less than 8 GB of RAM use the fallback **Qwen 3.5 0.8B** (\`${QWEN}\`, Apache-2.0). Both run on the CPU, slowly (about 9 and 13 output tokens per second in our run, task cc02), which is fine for learning.` },
        { code: { label: "Ollama with the local model (once)", lang: "bash", code: `docker network create synfra-ai
docker run -d --name ollama --network synfra-ai -p 11434:11434 \\
  -v synfra-ollama:/root/.ollama ollama/ollama:0.40.25
docker exec ollama ollama pull ${GRANITE}     # about 2.2 GB; or ${QWEN} (about 1.3 GB)
curl -s localhost:11434/api/version` } },
        { md: "The stored runs used the `alpine/k8s:1.37.4` container (it has curl and jq) on the same Docker network, with `OLLAMA=http://ollama:11434`; on your laptop set `OLLAMA=http://localhost:11434` and run the same commands. Models stay loaded for 5 minutes after a request (Ollama's default `keep_alive`), so the first request after a pause is slower." },
        { code: { label: "MLflow tracking server (for the pipelines tasks)", lang: "bash", code: `docker run -d --name mlflow --network synfra-ai -p 5000:5000 ghcr.io/mlflow/mlflow:v3.19.0 \\
  mlflow server --host 0.0.0.0 --port 5000 --allowed-hosts '*'
export MLFLOW_TRACKING_URI=http://localhost:5000   # then run the task's Python with MLflow 3.19 installed` } },
        { code: { label: "kind cluster (for the Kubernetes tasks)", lang: "bash", code: `kind create cluster --name ai --image kindest/node:v1.37.0
kind load docker-image ollama/ollama:0.40.25 --name ai   # large: load it once
kubectl create namespace ai` } },
        { md: `**The Python tasks** (marked "re-run on every build") need only Python 3 and the [practice files](/downloads/prep/ai-devops/README.md): download them into one folder and run the script there. All data is fictional.\n\n**GPU items** (MIG, time-slicing, the GPU Operator, KServe with an LLM) and paid-API items are marked "Reviewed against docs, not executed": read them, and practise them only on a GPU cluster you are allowed to use.\n\n**When you finish:** \`docker rm -f ollama mlflow; kind delete cluster --name ai; docker network rm synfra-ai\` (add \`docker volume rm synfra-ollama\` to free the model files).\n\n**Kubernetes basics are not repeated here:** see the [Kubernetes & OpenShift workbook](/prep/k8s-openshift) and the [DevOps workbook](/prep/devops).` },
      ],
    }),
  ],
};
