// E1 (portable hosting): which model serves /api/ai.
//
//   AI_BACKEND unset / "workers-ai" → Cloudflare Workers AI binding (production default)
//   AI_BACKEND "off"                → switched off with a clear message
//   AI_BACKEND "openai-compatible"  → POST {AI_OPENAI_BASE_URL}/chat/completions
//                                     (any OpenAI-compatible server: a hosted API,
//                                     or a local one such as Ollama or llama.cpp)
//
// Offline mode always resolves to "off" unless an OpenAI-compatible base URL
// on this machine is configured (a local model needs no internet).

import { isOfflineMode, offCloudflare } from "@/lib/runtime/target";

export type AiBackend = "workers-ai" | "off" | "openai-compatible";

export function aiBackend(): AiBackend {
  // Cloudflare build: always Workers AI, whatever AI_BACKEND says.
  if (!offCloudflare()) return "workers-ai";
  const v = process.env.AI_BACKEND;
  if (v === "openai-compatible" && process.env.AI_OPENAI_BASE_URL) {
    if (!isOfflineMode()) return "openai-compatible";
    const host = safeHost(process.env.AI_OPENAI_BASE_URL);
    return host === "localhost" || host === "127.0.0.1" || host === "host.docker.internal" ? "openai-compatible" : "off";
  }
  if (v === "off" || isOfflineMode()) return "off";
  return "workers-ai";
}

function safeHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

export function aiOffMessage(): string {
  return isOfflineMode()
    ? "Offline mode — local only: the AI assistant needs the internet and is switched off."
    : "The AI assistant is switched off on this server.";
}

type AiRunResult = { response?: string };

// Same shape as the Workers AI binding's run(), so the route code is shared.
export function openAiCompatibleRunner() {
  const base = (process.env.AI_OPENAI_BASE_URL ?? "").replace(/\/+$/, "");
  const model = process.env.AI_OPENAI_MODEL ?? "";
  const key = process.env.AI_OPENAI_API_KEY;
  return {
    async run(_cfModel: string, input: Record<string, unknown>): Promise<AiRunResult> {
      const res = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}) },
        body: JSON.stringify({ model, messages: input.messages, max_tokens: input.max_tokens }),
      });
      if (!res.ok) throw new Error(`AI endpoint answered ${res.status}`);
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      return { response: data.choices?.[0]?.message?.content ?? "" };
    },
  };
}
