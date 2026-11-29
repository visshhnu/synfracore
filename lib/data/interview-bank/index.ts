import type { InterviewQuestion } from "./types";
import { questions as devopsEngineerQuestions } from "./devops-engineer";

// Server-side only — pulls in every role's full question bank (answers,
// lookFor bullets, everything), which is fine for a build-time prerendered
// page but should never be imported from a Client Component bundle. Only
// roles with an actual bank file belong here; a role existing on
// /careers/[role] does not by itself mean it has an interview bank yet.
export interface InterviewRole {
  title: string;
  summary: string;
  questions: InterviewQuestion[];
}

export const interviewRoles: Record<string, InterviewRole> = {
  "devops-engineer": {
    title: "DevOps Engineer",
    summary:
      "40+ original questions across Linux, Git, CI/CD, Docker, Kubernetes, Terraform, Ansible, monitoring, incident response, and the AI-era skills every DevOps interview now touches.",
    questions: devopsEngineerQuestions,
  },
};
