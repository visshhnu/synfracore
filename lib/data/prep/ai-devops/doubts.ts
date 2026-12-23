// AI-DevOps workbook: "Common doubts" — what learners ask before they start.
import type { PrepSection } from "../types";
import { S, checked, qa } from "./sources";

export const doubts: PrepSection = {
  slug: "doubts",
  title: "Common doubts",
  intro: "Eight questions DevOps and SRE engineers ask before preparing for an AI-platform interview. Short answers; the sections that follow go deeper.",
  items: [
    qa("w01", { level: "Basic", title: "Do I need to be a data scientist?", tags: ["career"],
      answer: "No. These roles hire **platform** skills: running model servers reliably, scheduling GPUs, building pipelines, watching cost and latency, and keeping AI features secure. You need enough ML to talk to data scientists: what training, evaluation, inference and drift mean, what a model artefact is, and why a model that scored well last month can be wrong today. You do not need to derive back-propagation. This workbook teaches exactly that boundary." }),
    qa("w02", { level: "Basic", title: "MLOps, LLMOps, AIOps: which job is this?", tags: ["career", "terms"],
      answer: "Three different things that job ads mix up. **MLOps**: shipping and running models you train (pipelines, registry, serving, monitoring). **LLMOps**: running applications built on large language models, mostly ones you don't train (prompts, gateways, evals, token cost, safety). **AIOps**: using ML/AI to run IT operations (anomaly detection, alert grouping, incident summaries). Read the duties, not the title: \"KServe, Kubeflow, GPU\" is MLOps; \"prompt versioning, evals, LLM gateway\" is LLMOps; \"reduce alert noise, Prometheus anomaly detection\" is AIOps. [f02](/prep/ai-devops/foundations) has the full comparison." }),
    qa("w03", { level: "Basic", title: "Can I practise without a GPU?", tags: ["practice", "gpu"],
      answer: "Yes, for most of it. Small open models run on a laptop CPU through Ollama (this workbook's tasks did), Kubernetes scheduling for GPUs can be practised on kind (a GPU request just stays Pending, which is itself a lesson, [gp01](/prep/ai-devops/gpu)), and Kueue and Dynamic Resource Allocation run with no GPU at all. What you can't practise without a GPU: driver and operator installs, MIG and time-slicing, and real throughput numbers. Those items are marked \"Reviewed against docs, not executed\"; say so honestly in an interview." }),
    qa("w04", { level: "Basic", title: "Which local model should I use, and is it allowed at work?", tags: ["practice", "licence"], sources: [S.granite, S.qwen], volatile: true,
      answer: "This workbook uses **IBM Granite 4.2 3B** (`granite4.2:3b`) and, for small laptops, **Qwen 3.5 0.8B** (`qwen3.5:0.8b`). Both model cards state the **Apache-2.0** licence, which allows commercial use. Many popular open models use custom licences with conditions (user limits, acceptable-use rules), so at work the rule is: read the licence on the model card, record it with the model version, and let your company's policy decide. \"It's on Hugging Face\" is not a licence.",
      v: checked("Licence fields read on the Hugging Face model cards of ibm-granite/granite-4.2-3b and Qwen/Qwen3.5-0.8B on 2026-12-23.") }),
    qa("w05", { level: "Basic", title: "How much Kubernetes do I need?", tags: ["kubernetes"],
      answer: "Solid basics are assumed: Deployments, Services, probes, requests and limits, Jobs, namespaces, RBAC. AI platforms mostly run on Kubernetes, and the AI-specific parts sit on top: GPU resources, device plugins and DRA, batch queueing (Kueue), and model-serving operators (KServe). If probes, OOMKilled and Pending pods are not second nature yet, do the [Kubernetes & OpenShift workbook](/prep/k8s-openshift) first." }),
    qa("w06", { level: "Basic", title: "Do I need to code?", tags: ["skills"],
      answer: "Python, yes: reading a training script, a FastAPI model server and a small data check is everyday work, and every AIOps task here is a short Python script. Bash, YAML and one IaC tool as for any DevOps job. You are not expected to write ML algorithms from scratch; you are expected to automate, test and measure." }),
    qa("w07", { level: "Basic", title: "Will AI tools replace DevOps engineers?", tags: ["career"],
      answer: "Answer this one without hype either way. AI assistants already write configuration, summarise incidents and suggest fixes; someone still has to decide what they may touch, check what they produce, keep the systems they run on reliable, and own the outcome. Interviewers want to hear that you use the tools, measure them, and put guardrails around them ([agents in CI/CD](/prep/ai-devops/agents-cicd)). They distrust both \"AI will do everything\" and \"I don't use it\"." }),
    qa("w08", { level: "Basic", title: "How do I talk about AI experience I don't have yet?", tags: ["interview", "honesty"],
      answer: "Be precise. \"I served Granite 3B with Ollama on a kind cluster, added a readiness probe that waits for the model, and reproduced an OOMKilled pod with a low memory limit; I haven't run GPU serving in production\" is a strong answer. Claiming production GPU experience you don't have fails at the second follow-up (\"what MIG profile did you use, and why?\"). Pair every lab with what would change in production: real GPUs, multi-tenant quotas, cost reviews, on-call." }),
  ],
};
