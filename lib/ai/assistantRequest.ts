// APP1 (2026-12-23): what /ai-assistant sends to /api/ai, and how it reads
// the reply. Pure (no DOM, no fetch) so scripts/test-ai-request.mjs can check
// it against the real route.
//
// No `model` field: app/api/ai/route.ts reads only `system` and `messages`
// and pins its own model and max_tokens (AI_MODEL / AI_MAX_TOKENS), so the
// old `model: "claude-haiku-4-5-20251001"` was never used (LESSON9 open
// item 3). `max_tokens` is still sent exactly as before; the route ignores it
// too, but removing it was not part of this change.

export type ChatTurn = { role: "user" | "assistant"; content: string };

export const ASSISTANT_SYSTEM_PROMPT = `You are SynfraAI — an expert DevOps, Cloud, Platform Engineering, and AI Engineering assistant.\u0020
Specialties: Linux, Docker, Kubernetes, Helm, ArgoCD, Terraform, Ansible, Jenkins, GitHub Actions, AWS, Azure, GCP, Prometheus, Grafana, ELK, Python, LangChain, RAG, LLMOps, Cybersecurity, Data Analytics, Medical Coding.
Always provide: accurate technical answers, working code examples in fenced blocks with language tags, best practices, and clear structure using markdown.`;

/** The JSON body POSTed to /api/ai. */
export function assistantRequestBody(history: ChatTurn[]) {
  return { max_tokens: 1000, system: ASSISTANT_SYSTEM_PROMPT, messages: history };
}

/** The text to show for any of /api/ai's reply shapes. */
export function assistantReply(data: {
  status?: string;
  message?: string;
  error?: string | { message?: string };
  response?: string;
}): string {
  // /api/ai returns several distinct shapes, not just "success or throw":
  // collapsing all of them into the generic fallback string made the real,
  // intentional "not enabled yet" state look like a failure.
  if (data.status === "coming_soon") {
    // AI_ASSISTANT_ENABLED=false (or AI_BACKEND=off): a controlled response, not an error.
    return data.message || "The SynfraCore AI Assistant is switched off right now.";
  }
  if (data.status === "quota_exceeded") {
    // Sitewide daily Neuron-quota gate: also a controlled response.
    return data.message || "Daily free usage cap reached — try again tomorrow.";
  }
  if (data.error) {
    // 401 (signed out) returns { error: "Sign in required..." } as a plain
    // string; the proxy's own catch block returns { error: { message } }.
    return typeof data.error === "string" ? data.error : (data.error.message || "Something went wrong. Please try again.");
  }
  if (data.response) {
    // Workers AI's native shape is { response: string }.
    return data.response;
  }
  return "Sorry, I couldn't generate a response.";
}
