// DevOps workbook: the 3-week study plan.
import type { PrepSection } from "../types";
import { note } from "./sources";

export const studyPlan: PrepSection = {
  slug: "study-plan",
  title: "3-week study plan",
  intro: "About 1.5 hours a day, six days a week. The seventh day is for rest or for what you missed. Tick each week when it is done.",
  items: [
    note("plan-week-1", {
      level: "Basic",
      title: "Week 1: Linux, shell, Git and Docker",
      tags: ["plan"],
      body: [{
        table: {
          columns: ["Day", "Study", "Finish with"],
          rows: [
            ["1", "[Common doubts](/prep/devops/doubts), Linux l01–l08", "Find the three largest files without looking"],
            ["2", "Linux l09–l20", "Explain SIGTERM and SIGKILL aloud"],
            ["3", "[Shell](/prep/devops/shell-tasks) b01–b05", "Write the retry function from memory"],
            ["4", "Shell b06–b10", "Explain the three parts of strict mode"],
            ["5", "[Git](/prep/devops/git) g01–g10", "Cause a conflict and solve it"],
            ["6", "[Docker](/prep/devops/docker) d01–d15", "Debug a crashing container in four commands"],
          ],
        },
      }],
    }),
    note("plan-week-2", {
      level: "Intermediate",
      title: "Week 2: Kubernetes, pipelines and Terraform",
      tags: ["plan"],
      body: [{
        table: {
          columns: ["Day", "Study", "Finish with"],
          rows: [
            ["8", "[Kubernetes](/prep/devops/kubernetes) k01–k05", "Draw Deployment, ReplicaSet, pod and Service"],
            ["9", "Kubernetes k06–k10", "Name the first command for each pod error"],
            ["10", "Kubernetes k11–k20", "Explain requests and limits in one minute"],
            ["11", "[CI/CD](/prep/devops/cicd) j01–j06", "Write a small Jenkinsfile without help"],
            ["12", "CI/CD a01–a04", "Run one workflow in your own public repository"],
            ["13", "[Terraform](/prep/devops/terraform) t01–t10", "Read a plan aloud, and begin with the destroy number"],
          ],
        },
      }],
    }),
    note("plan-week-3", {
      level: "Intermediate",
      title: "Week 3: GitOps, monitoring, scenarios and the mock test",
      tags: ["plan"],
      body: [
        {
          table: {
            columns: ["Day", "Study", "Finish with"],
            rows: [
              ["15", "[GitOps](/prep/devops/gitops) o01–o08", "Compare rolling, blue-green and canary"],
              ["16", "[Monitoring](/prep/devops/monitoring) m01–m10", "Calculate the error budget for 99.9%"],
              ["17", "[Troubleshooting](/prep/devops/troubleshooting) x01–x15", "Three scenarios aloud, two minutes each"],
              ["18", "[Interview questions](/prep/devops/interview-questions) q01–q25", "Mark the ones you could not answer"],
              ["19", "Interview questions q26–q40, [HR round](/prep/devops/hr-round)", "Your outage story in 90 seconds"],
              ["20", "[Mock test](/practice/prep-devops-mock), 40 questions", "Read the explanation of each wrong answer"],
            ],
          },
        },
        { md: "Below 70% in the mock? Repeat the sections of your wrong answers and take it again after two days. At 80% or more, spend the time on speaking practice instead: knowing the answer and saying it well are two skills." },
      ],
    }),
  ],
};
