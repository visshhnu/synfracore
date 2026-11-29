export type Level = "fresher" | "mid" | "senior";

export interface InterviewQuestion {
  id: string; // "devops-engineer-k8s-003", unique, stable, never reused
  role: string; // career role slug
  topic: string; // e.g. "kubernetes", "ci-cd", "ai-era"
  level: Level;
  question: string;
  answer: string; // model answer, 80-220 words, original wording
  lookFor: string[]; // 2-4 bullets: what a strong answer must contain
  followUp?: string; // a likely interviewer follow-up
  lesson: { academy: string; technology: string; section: string }; // must exist in content registry
}
