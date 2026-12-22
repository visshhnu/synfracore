// Kubernetes & OpenShift workbook: "HR and manager round". Teaching content
// with fictional sample answers; nothing here claims a run.
import type { PrepSection } from "../types";
import { qa } from "./sources";

export const hrRound: PrepSection = {
  slug: "hr-round",
  title: "HR and manager round",
  intro: "Eight questions that platform and OpenShift roles add to the usual HR round. Replace every sample answer with your own true story; a story you cannot defend at the second follow-up hurts more than a small one told well. The general HR questions are in the [DevOps workbook](/prep/devops/hr-round).",
  items: [
    qa("h01", { level: "Basic", title: "Tell me about yourself (platform version)", tags: ["introduction"],
      answer: "60 to 90 seconds: now, before, a result, next.\n\n\"I look after the Kubernetes platform for about 30 internal services at a retail company: upgrades, the Gateway, monitoring and the GitOps setup. Before that I was a Linux administrator, which is why I start every incident from the node up. Last quarter I moved our clusters two minor versions forward with no customer-visible downtime. I want to work on a platform that other teams use by themselves, with OpenShift.\"" }),
    qa("h02", { level: "Scenario", title: "Describe a cluster outage you handled", tags: ["outage", "star"],
      answer: "Situation, task, action, result, lesson, in under two minutes.\n\n\"During a node upgrade, drains stopped and the upgrade window was running out. I found one app with 1 replica and a PDB of `minAvailable: 1`, so no eviction was ever allowed. I called the owning team, we scaled it to 2 for the window, and the upgrade finished on time. Afterwards I added a check that warns on any PDB that allows zero disruptions.\"\n\nSay \"I\" for your actions and \"we\" for the team's." }),
    qa("h03", { level: "Scenario", title: "A team wants cluster-admin \"to move faster\". What do you say?", tags: ["stakeholders", "security"],
      answer: "Start from their goal, not the rule: \"What are you blocked on?\" Usually it is one missing right (create a CRD, read events cluster-wide) or a slow ticket process. Give exactly that, through a Role or a self-service template, and fix the slow process. Explain the risk in their terms: \"With cluster-admin, one leaked CI token can delete every team's apps, including yours.\"" }),
    qa("h04", { level: "Basic", title: "How do you keep up with Kubernetes and OpenShift changes?", tags: ["learning"],
      answer: "Be specific and modest: the Kubernetes release notes and the deprecation guide for each minor version, the OpenShift release notes before each update, and a kind cluster or OpenShift Local to try changes before they reach work. Mention one change you acted on, for example moving manifests off a deprecated API before an upgrade." }),
    qa("h05", { level: "Scenario", title: "You disagree with your lead about a migration plan", tags: ["conflict"],
      answer: "\"I would write down both options with their risks and a way to test the riskiest part cheaply, for example on a staging cluster, and suggest we decide on that evidence. If the lead still chooses the other plan, I commit to it fully and say so, and I make sure the risk I saw is monitored.\" Disagree once, with data; then help the decision succeed." }),
    qa("h06", { level: "Basic", title: "How do you work with on-call?", tags: ["on-call"],
      answer: "Show that you take it seriously and improve it: \"I have been on a weekly rotation. During an incident I fix users first and write the timeline as I go. Afterwards I turn the noisiest alert into either a real fix or a quieter, better alert. I would like to know how often your rotation is paged.\"" }),
    qa("h07", { level: "Basic", title: "Why OpenShift and not plain Kubernetes (or the other way round)?", tags: ["opinion"],
      answer: "There is no right brand; show that you judge trade-offs. \"OpenShift gives a supported, integrated platform with stricter security defaults, which suits regulated companies and small platform teams. Plain Kubernetes, managed by a cloud, gives more freedom and often lower cost but more parts to choose and maintain. I am comfortable with both, because the core objects are the same.\"" }),
    qa("h08", { level: "Basic", title: "Questions to ask the interviewer", tags: ["questions"],
      answer: "Pick two:\n- \"Which Kubernetes or OpenShift versions do you run, and how far behind the newest are you?\"\n- \"How do teams get a new namespace or project today?\"\n- \"What was the last production incident on the platform, and what changed afterwards?\"\n- \"How is on-call shared between the platform and application teams?\"\n- \"What would you want this person to have improved after six months?\"" }),
  ],
};
