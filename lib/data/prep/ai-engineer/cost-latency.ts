// AI Engineer workbook: cost and latency. Prices are from the providers'
// pricing pages read on 2026-12-28; the traffic numbers are made up for the
// exercises and say so.
import type { PrepSection } from "../types";
import { buildTask, checked, qa, S } from "./sources";

const B = "/prep/ai-engineer";

export const costLatency: PrepSection = {
  slug: "cost-latency",
  title: "Cost and latency",
  intro: "Where an AI feature's money and time go, and the levers that cut them: token counts, prompt caching, model routing, batch jobs, response caches, streaming, retries and rate limits. Prices were read on 28 December 2026 and change often.",
  items: [
    qa("cl01", { level: "Basic", title: "What makes up the cost of one request?", tags: ["cost", "tokens"], volatile: true, sources: [S.claudePricing, S.claudeCaching],
      v: checked("Claude pricing page read on 2026-12-28: input and output priced per million tokens; cache reads at 0.1× input for most models (0.05× for Opus and Sonnet 5.6 and 5.5); cache writes 1.25× (5-minute) or 2× (1-hour); Batch API 50% off."),
      answer: "Input tokens × the input price, plus output tokens × the output price (output usually costs about 5 times as much per token). Input includes everything you send each time: system prompt, tool definitions, retrieved chunks and the whole conversation so far. Adjustments: cached input is read at a fraction of the price (on the Claude API, 0.1× for most models and 0.05× for Opus and Sonnet 5.6 and 5.5, read 28 December 2026), writing to the cache costs a bit more, and the Batch API is half price. Agents multiply all of this by the number of turns." }),
    qa("cl02", { level: "Intermediate", title: "Where do you start when the bill is too high?", tags: ["cost"],
      answer: "Measure first: log input, output and cached tokens per request, per route ([Shipping](" + B + "/shipping) sh04). Then, roughly in order of ease:\n1. **Cache the stable prefix** (system prompt and tools): often the biggest saving for chat and agents ([Foundations](" + B + "/foundations) f05, f12).\n2. **Trim input:** fewer and shorter chunks, summarise old turns, drop unused tools.\n3. **Cap output:** `max_tokens`, \"answer in under 120 words\".\n4. **Route** easy requests to a smaller model (cl03), checked with evals.\n5. **Batch** work that can wait (cl04).\n6. **Cache whole answers** for repeated questions (cl05)." }),
    buildTask("cl03", { level: "Intermediate", title: "Route requests to the cheapest model that is good enough", tags: ["routing", "cost"], volatile: true, sources: [S.claudePricing],
      task: "30,000 requests a month in three kinds. Compare sending everything to Sonnet with routing FAQ and triage to Haiku and complex billing cases to Sonnet.",
      after: [{ md: "Routing cuts this made-up bill from about USD 265 to about USD 85 a month. It's only a saving if quality holds: run the golden set on each route's model, and keep a fallback to the bigger model when the small one is unsure (low confidence, or a guardrail fails)." }] }),
    qa("cl04", { level: "Intermediate", title: "When do you use a batch API?", tags: ["batch", "cost"], volatile: true, sources: [S.claudePricing],
      v: checked("Claude pricing page read on 2026-12-28: the Batch API is priced at 50% of standard rates."),
      answer: "For work that doesn't need an answer now: nightly ticket tagging, re-summarising the knowledge base, running a big eval, back-filling embeddings or labels. You submit many requests together and collect the results later; the price is half the normal rate (read 28 December 2026). It doesn't suit anything a user is waiting for." }),
    buildTask("cl05", { level: "Intermediate", title: "A response cache with a safe key", tags: ["caching"],
      task: "Cache whole answers. Build the key from the model, the prompt version, the normalised question and the versions of the retrieved documents, and show that a document update gives a new key.",
      after: [{ md: "The first two questions differ only in case and punctuation, so they share an answer. When KB-003 moves to v4, the key changes, so nobody gets an answer based on the old document. Leave the tenant in the key too when answers can depend on the customer's own data ([Guardrails](" + B + "/guardrails) gr05)." }],
      mistake: ["Caching on the question text alone.", "Include everything that changes the answer: model, prompt version, document versions and tenant."] }),
    buildTask("cl06", { level: "Intermediate", title: "Retries with backoff and jitter", tags: ["retries", "reliability"],
      task: "A simulated API returns 429 twice and 529 once before succeeding. Retry with exponential backoff and full jitter, and follow `Retry-After` when the server sends it.",
      after: [{ md: "The first wait follows the server's `Retry-After: 2`; the later ones are random within a growing window, so many clients that failed together don't retry together. Retry only errors that can pass (429, 5xx, timeouts), never a 400, and cap the attempts. Official SDKs already retry some errors: check before adding your own layer, or you multiply the attempts." }] }),
    qa("cl07", { level: "Intermediate", title: "How do you make a chat feel fast?", tags: ["latency", "streaming"],
      answer: "Users judge the time to the **first token** and whether something visibly happens. Stream the answer as it is generated. Show progress for slow steps (\"searching the help centre…\"). Run independent steps in parallel (retrieval and a user lookup). Keep prompts short and cache the stable prefix (cached prefixes are also faster to process). Use a smaller model for quick steps like classification. Measure p50 and p95 for each step, not only the total." }),
    buildTask("cl08", { level: "Intermediate", title: "Rate-limit each workspace with a token bucket", tags: ["rate-limiting"],
      task: "Allow 60 requests a minute per workspace with a burst of 10. Show what happens to 15 requests at once, and when new ones are allowed.",
      after: [{ md: "Ten pass, five get 429 with a `Retry-After`. Tokens refill at one a second, so at t=1 s one more request passes and at t=1.2 s the next must wait. In production keep the counters in a shared store (Redis or a Durable Object), not in one server's memory, and limit by tokens or spend as well as by requests ([Guardrails](" + B + "/guardrails) gr12)." }] }),
    qa("cl09", { level: "Advanced", title: "How do you put a cost limit on an agent?", tags: ["agents", "cost"],
      answer: "Count as you go: add up input and output tokens after every model call, and stop when a turn, token or money budget is reached, with an honest message (\"I couldn't finish; a person will follow up\") rather than a silent failure ([Agents](" + B + "/agents) ag03). Also: cache the system prompt and tools, so the repeated prefix is cheap; trim or summarise tool results before they go back in; and set a lower budget for anonymous users. Alert on runs far above the median: they are usually loops." }),
    qa("cl10", { level: "Intermediate", title: "Self-host an open model, or call an API?", tags: ["self-hosting", "cost"],
      answer: "An API wins on quality, effort and small or uneven traffic: you pay per token, with no idle machines. Self-hosting an open-weight model can win when traffic is large and steady, data must stay on your own machines, or you need a small fine-tuned model. Count everything: GPUs (often idle), people to run it, upgrades, evals and a fallback. Serving, autoscaling and GPU cost belong to the platform side: see the [AI-DevOps workbook](/prep/ai-devops)." }),
  ],
};
