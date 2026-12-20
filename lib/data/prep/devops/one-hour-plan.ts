// DevOps workbook: the one-hour plan and what you need on your computer.
import type { PrepSection } from "../types";
import { S, checked, note } from "./sources";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "One-hour plan",
  intro: "Interview tomorrow? Use this page. More time? Start with the 3-week plan at the end and come back here the evening before.",
  items: [
    note("plan-1h", {
      level: "Basic",
      title: "One hour before the interview, and the practice setup",
      tags: ["plan", "setup"],
      sources: [S.wsl, S.kind],
      volatile: true,
      v: checked("The WSL and kind commands were read in their official docs."),
      body: [
        {
          table: {
            columns: ["Minutes", "Do this", "Where"],
            rows: [
              ["0–10", "Say your introduction and your outage story aloud, twice", "[HR round](/prep/devops/hr-round): h01, h02"],
              ["10–25", "Pods that fail: CrashLoopBackOff, ImagePullBackOff, OOMKilled, Pending", "[Kubernetes](/prep/devops/kubernetes): k06, k07, k08, k10"],
              ["25–35", "Disk full, ports, processes", "[Linux](/prep/devops/linux-tasks): l01, l09, l11, l12"],
              ["35–45", "One scenario with the five-step method", "[Troubleshooting](/prep/devops/troubleshooting): x01"],
              ["45–55", "Explain one pipeline of your own from commit to production", "[CI/CD](/prep/devops/cicd): j01, j05"],
              ["55–60", "Choose your two questions for the interviewer", "[HR round](/prep/devops/hr-round): h10"],
            ],
          },
        },
        { md: "**To practise the tasks, you need** (all free, all on your own computer):" },
        {
          table: {
            columns: ["Tool", "For", "How"],
            rows: [
              ["Linux terminal", "Linux, shell, Git", "On Windows: `wsl --install` in an administrator PowerShell, then restart"],
              ["Docker", "Docker section", "Docker Desktop, or Docker Engine inside Linux"],
              ["kind + kubectl", "Kubernetes, GitOps", "`kind create cluster` (needs Docker)"],
              ["Terraform", "Terraform section", "One program file; only the `local` and `random` providers are used"],
              ["Prometheus", "Monitoring section", "Only the `promtool` program from the download"],
              ["GitHub account", "GitHub Actions", "The free plan and a public repository"],
            ],
          },
        },
        { md: "A computer with 8 GB of memory is enough if you run one thing at a time. When you finish for the day, `kind delete cluster` frees the memory. Nothing here needs a cloud account, so there is no bill.\n\n**How to use a task:** read it, try it for ten minutes, then open the solution. Type the commands yourself; copying teaches you very little." },
      ],
    }),
  ],
};
