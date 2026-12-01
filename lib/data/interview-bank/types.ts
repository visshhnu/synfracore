export type Level = "fresher" | "mid" | "senior";

// "concept" (default) is a standard explain-this question. "scenario" poses
// a situation (a fictional chart excerpt, a stakeholder conflict) the
// candidate has to reason through. "task" is a hands-on exercise with a
// real solution — SQL, an Excel formula, VBA, or a coded claim line list —
// which is why `code` is required whenever `type` is "task".
export type QuestionType = "concept" | "scenario" | "task";

export interface InterviewQuestion {
  id: string; // "devops-engineer-k8s-003", unique, stable, never reused
  role: string; // career role slug
  topic: string; // e.g. "kubernetes", "ci-cd", "ai-era"
  level: Level;
  type?: QuestionType; // defaults to "concept" where omitted
  question: string;
  answer: string; // model answer, 80-220 words, original wording
  code?: string; // the solution for a "task" question — rendered in a <pre> block, required when type is "task"
  redFlags?: string[]; // 1-3 bullets: what a weak answer does — the interviewer's-eye view
  lookFor: string[]; // 2-4 bullets: what a strong answer must contain
  followUp?: string; // a likely interviewer follow-up
  lesson: { academy: string; technology: string; section: string }; // must exist in content registry
}
