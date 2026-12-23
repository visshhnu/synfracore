// AI-DevOps workbook: "HR and manager round". Teaching content with
// fictional sample answers; nothing here claims a run.
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR and manager round",
  intro: "Eight questions AI-platform roles add to the usual HR round, with sample answers to replace with your own true stories. General HR questions are in the [DevOps workbook](/prep/devops/hr-round).",
  items: [
    qa("h01", { level: "Basic", title: "Tell me about yourself (AI-platform version)", tags: ["introduction"],
      answer: "60 to 90 seconds: now, before, a result, next.\n\n\"I'm a DevOps engineer moving into ML platforms. I run our Kubernetes clusters and CI pipelines, and for the last six months I've supported our data science team: I moved their training scripts into Kubernetes Jobs with checkpoints, set up MLflow tracking, and added a dashboard for the model API's latency and errors. In my own lab I've served Granite on kind with probes that wait for the model and reproduced the usual OOM and GPU-pending failures. I want a role where I build the platform that models run on.\"" }),
    qa("h02", { level: "Basic", title: "Why AI platforms, and why now?", tags: ["motivation"],
      answer: "Give a reason grounded in work, not hype: \"Our data scientists were blocked for days waiting for GPUs and debugging deployments. Fixing that was the most valuable thing I did last year, and I want to do it properly.\" Then one line about what you've learned since (the labs in this workbook) and what you want to learn in the role." }),
    qa("h03", { level: "Intermediate", title: "Tell me about a failure", tags: ["failure", "behavioural"],
      answer: "Pick a real one where you owned part of the cause. Structure: situation, what you did, what went wrong, what you changed. Example (replace with yours): \"I set a liveness probe on our model API that called the model. Under a traffic spike the calls slowed, liveness failed, and Kubernetes restarted healthy pods, which made the outage worse. I moved the model check to readiness, made liveness a cheap health endpoint, and added a load test with slow responses to our release checklist.\"" }),
    qa("h04", { level: "Intermediate", title: "How do you work with data scientists?", tags: ["collaboration"],
      answer: "Show you respect their expertise and protect production. \"I treat them as the platform's customers: I ask what slows them down, build the paved path (templates for training jobs, one command to register and deploy), and agree the rules together: eval gates, resource quotas, what 'ready for production' means. When we disagree, we test it: a load test or an eval run settles most arguments.\"" }),
    qa("h05", { level: "Intermediate", title: "A manager wants an AI feature live in two weeks. What do you say?", tags: ["pressure", "judgement"],
      answer: "Neither yes nor no: scope it. \"What's the smallest version that delivers value? An internal pilot behind the gateway, with logging, a basic eval set and a human in the loop, is possible in two weeks. Public launch needs load testing, safety cases and a rollback path; here's what that adds.\" Name the risks in business terms (wrong answers to customers, data leaks, cost spikes) and offer the plan." }),
    qa("h06", { level: "Intermediate", title: "How do you keep up with this field?", tags: ["learning"],
      answer: "Be specific and modest: release notes of the tools you run (Kubernetes, vLLM, KServe, Kueue), provider deprecation pages (model versions retire on schedules), one or two newsletters, and hands-on: \"when something new matters to us I try it in a kind cluster first.\" Mention a recent change you acted on, for example re-checking model licences or a metric renamed in an upgrade." }),
    qa("h07", { level: "Intermediate", title: "Have you used AI tools in your own work? How?", tags: ["ai-tools"],
      answer: "Honest and practical: \"Yes, for drafting scripts and config, explaining unfamiliar code and summarising long logs. I review everything before it runs: I've seen it be confidently wrong (a small model told me readiness probes restart containers). I don't paste secrets or customer data into tools that aren't approved.\" Interviewers want a user with judgement, not a fan or a refuser." }),
    qa("h08", { level: "Basic", title: "Questions to ask the interviewer", tags: ["questions"],
      answer: "Pick two or three: \"Which models do you run self-hosted, and which through APIs?\", \"How do teams get GPUs today, and how long do they wait?\", \"How is a new model or prompt approved for production?\", \"What does on-call look like for the AI features?\", \"What would you want this role to have fixed after six months?\" Each one tells you how mature the platform is." }),
  ],
};
