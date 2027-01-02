// DevOps Engineer Interview Prep workbook (Phase 9, 2026-12-20): selected
// and rewritten from this site's DevOps lessons, with changing facts checked
// against the official docs. Section and item ids are stored in
// lesson_progress, so they must never be renamed once live.
import type { PrepWorkbook } from "../types";
import { oneHourPlan } from "./one-hour-plan";
import { doubts } from "./doubts";
import { linuxTasks } from "./linux-tasks";
import { shellTasks } from "./shell-tasks";
import { gitTasks } from "./git";
import { dockerTasks } from "./docker";
import { kubernetesTasks } from "./kubernetes";
import { cicdTasks } from "./cicd";
import { terraformTasks } from "./terraform";
import { gitopsTasks } from "./gitops";
import { monitoringTasks } from "./monitoring";
import { troubleshooting } from "./troubleshooting";
import { interviewQuestions } from "./interview-questions";
import { hrRound } from "./hr-round";
import { studyPlan } from "./study-plan";

export const devops: PrepWorkbook = {
  slug: "devops",
  title: "DevOps Engineer Interview Prep: Linux to Kubernetes",
  tagline: "Linux, Docker, Kubernetes and Terraform tasks for your own computer, plus CI/CD.",
  summary: "Hands-on tasks with real outputs for Linux, shell, Git, Docker, Kubernetes, CI/CD, Terraform, GitOps and monitoring, then troubleshooting scenarios, 40 interview questions, an HR round, a 3-week plan and a 40-question mock test. Practise on your own computer, with no cloud account and no cloud bill.",
  banner: "All companies, hosts and data are fictional. Bash and Git outputs are re-run on every build; Linux, Docker, Kubernetes, Terraform and Prometheus outputs come from one real run, named under each task. Jenkins, GitHub Actions and Argo CD files were reviewed, not executed. Practise on your own computer, never on a company server.",
  color: "#3B82F6",
  domains: ["Tech"],
  roles: ["DevOps Engineer", "Platform Engineer"],
  level: "Intermediate", // the level to START at (hub filter)
  links: [
    { label: "Next level: Senior DevOps & Platform Engineer workbook", href: "/prep/senior-platform" },
    { label: "DevOps lessons", href: "/academies/devops" },
    { label: "DevOps engineer roadmap", href: "/roadmaps/devops-engineer" },
    { label: "DevOps interview questions", href: "/interview/devops-engineer" },
    { label: "DevOps learning path", href: "/paths/devops-engineer" },
    { label: "SRE workbook (the reliability side)", href: "/prep/sre" },
  ],
  mockTest: { setSlug: "prep-devops-mock", title: "Mock test: 40 questions from Linux to monitoring" },
  downloads: [
    { file: "practice-setup.sh", bytes: 3356, use: "Creates the practice folder for the Linux and shell tasks (no install, no network)" },
    { file: "README.md", bytes: 563, use: "How to use the practice script" },
  ],
  // Parts, each lighter than the homepage (page weight = Worker CPU).
  printParts: [
    { slug: "linux-shell", title: "Part 1: Plan, doubts, Linux and shell", sections: ["one-hour-plan", "doubts", "linux-tasks", "shell-tasks"] },
    { slug: "git-docker", title: "Part 2: Git and Docker", sections: ["git", "docker"] },
    { slug: "kubernetes", title: "Part 3: Kubernetes", sections: ["kubernetes"] },
    { slug: "pipelines", title: "Part 4: CI/CD and Terraform", sections: ["cicd", "terraform"] },
    { slug: "operate", title: "Part 5: GitOps, monitoring and troubleshooting", sections: ["gitops", "monitoring", "troubleshooting"] },
    { slug: "interview", title: "Part 6: Interview questions, HR round and study plan", sections: ["interview-questions", "hr-round", "study-plan"] },
  ],
  sections: [
    oneHourPlan, doubts, linuxTasks, shellTasks, gitTasks, dockerTasks, kubernetesTasks, cicdTasks,
    terraformTasks, gitopsTasks, monitoringTasks, troubleshooting, interviewQuestions, hrRound, studyPlan,
  ],
};
