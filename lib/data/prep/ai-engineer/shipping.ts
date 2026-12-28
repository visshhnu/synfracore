// AI Engineer workbook: shipping and operating an AI feature. Serving,
// autoscaling and infrastructure are covered by the AI-DevOps workbook
// (PREP12), which this section links to instead of repeating.
import type { PrepSection } from "../types";
import { buildTask, checked, note, qa, S } from "./sources";

const B = "/prep/ai-engineer";

export const shipping: PrepSection = {
  slug: "shipping",
  title: "Shipping and operating",
  intro: "Getting an AI feature to users safely and keeping it healthy: release checklists, gradual rollouts, tracing with OpenTelemetry, prompt versioning, model upgrades, fallbacks, feedback loops and incidents. For serving models, GPUs and infrastructure, see the AI-DevOps workbook.",
  items: [
    qa("sh01", { level: "Intermediate", title: "What is on your release checklist for an AI feature?", tags: ["release"],
      answer: "- The golden set passes the gate, with no regressions in the must-never-fail group ([Evaluation](" + B + "/evaluation) ev07).\n- Canary injection and data-scope tests pass ([Guardrails](" + B + "/guardrails) gr08, [MCP](" + B + "/mcp) mc09).\n- Model id, prompt version and index version pinned and logged.\n- Cost estimate per request and a spend alert set.\n- Rate limits, timeouts and `max_tokens` set.\n- A fallback for provider errors, and a kill switch (a flag that turns the feature off).\n- A visible way to reach a person, and a feedback button.\n- Support knows what changed. Privacy review done for what is logged." }),
    qa("sh02", { level: "Intermediate", title: "How do you roll out a new prompt or model?", tags: ["rollout", "feature-flags"],
      answer: "Behind a flag, in steps: internal users first, then a few percent of traffic, then more, each step watching the online metrics and guardrail rates against the old version ([Evaluation](" + B + "/evaluation) ev11, ev13). Keep the old version deployable, so rollback is a flag change, not a deploy. For risky changes, run the new version in **shadow mode** first: it answers in the background, its answers are logged and scored, and users still see the old one." }),
    qa("sh03", { level: "Intermediate", title: "What do you log for every model call?", tags: ["logging", "observability"],
      answer: "A request id and conversation id; the user and tenant (as ids); the route; model id; prompt name, version and hash (sh07); retrieved document ids and versions; tool calls with arguments and results (masked); input, output and cached token counts; latency per step; stop reason; guardrail results; and the final status. Log the content of prompts and answers only where your privacy rules allow it, masked, with a retention limit (sh04)." }),
    note("sh04", { level: "Advanced", title: "Tracing with the OpenTelemetry GenAI conventions", tags: ["opentelemetry", "tracing", "privacy"], volatile: true, sources: [S.otelGenai],
      v: checked("OpenTelemetry GenAI semantic conventions repository read on 2026-12-28: status Development; operation names include invoke_agent, execute_tool and chat; attributes gen_ai.provider.name, gen_ai.usage.input_tokens; content capture is opt-in."),
      body: [
        { md: "OpenTelemetry has semantic conventions for generative AI: shared span and attribute names, so traces from different SDKs and vendors look the same. Read on 28 December 2026, they live in their own repository (`open-telemetry/semantic-conventions-genai`) with status **Development**, which means names can still change: pin the version you follow." },
        { table: { columns: ["Span (operation)", "What it covers", "Useful attributes"], rows: [
          ["`invoke_agent`", "One agent run", "agent name, conversation id"],
          ["`chat`", "One model call", "`gen_ai.provider.name`, request model, `gen_ai.usage.input_tokens`, output tokens, finish reason"],
          ["`execute_tool`", "One tool call", "tool name, call id, error status"],
        ] } },
        { md: "**Content capture is opt-in.** By default the instrumentation records metadata (models, token counts, timings), not prompts and answers; capturing the text is a setting you turn on deliberately. Before you do, mask personal data ([Guardrails](" + B + "/guardrails) gr04), restrict who can read the traces, and set a retention period, because traces with content are as sensitive as the conversations themselves." },
      ] }),
    qa("sh05", { level: "Intermediate", title: "How do you handle model deprecations and upgrades?", tags: ["model-lifecycle"], volatile: true, sources: [S.openaiDeprecations, S.claudeModels],
      v: checked("OpenAI deprecations page read on 2026-12-28: the Assistants API was shut down on 26 August 2026; gpt-4o and gpt-4.1 are scheduled to shut down on 14 January 2027. Claude API version 2026-10-21 removes temperature, top_p and top_k (Claude docs, read 2026-12-23 for LESSON9b)."),
      answer: "Providers retire models and APIs on published dates: on the OpenAI deprecations page (read 28 December 2026), the Assistants API was shut down on 26 August 2026 and gpt-4o and gpt-4.1 are scheduled for 14 January 2027. So: pin exact model ids in config, not code; watch each provider's deprecations page; and treat an upgrade like any change: run the full eval on the new model, compare cost and latency, roll out behind a flag (sh02). Expect to retune prompts: a newer model can follow instructions more literally, and parameters can be removed (the Claude API dropped temperature, top_p and top_k in API version 2026-10-21)." }),
    qa("sh06", { level: "Intermediate", title: "What happens when the model provider is down?", tags: ["fallback", "reliability"],
      answer: "Plan the degraded mode before you need it: retries with backoff for short errors ([Cost](" + B + "/cost-latency) cl06); a timeout; then a fallback: a second model or provider (tested by the same eval, with its own prompt if needed), or a non-AI path (show the top help articles from search, open a ticket for a person). Tell the user honestly what is happening. Use a circuit breaker so a long outage doesn't pile up waiting requests." }),
    buildTask("sh07", { level: "Intermediate", title: "Version prompts like code", tags: ["prompt-versioning"],
      task: "Keep prompts in a registry with a name and version, log a content hash with every request, and detect a silent edit to a released version.",
      after: [{ md: "Logging `helpdesk-answer@7` with its hash lets you trace any bad answer back to the exact prompt. The lock check fails when someone edits v7 in place instead of releasing v8, so CI can refuse it. Store prompts in the repository, reviewed like code, and run the eval on each new version ([Evaluation](" + B + "/evaluation) ev07)." }] }),
    qa("sh08", { level: "Intermediate", title: "How do you turn user feedback into improvements?", tags: ["feedback-loop"],
      answer: "Make feedback cheap (thumbs with an optional reason, and \"talk to a person\" counts as a signal). Send negative feedback and handovers to a review queue, read by someone who knows support. Label each case: retrieval missed, wrong document, model ignored the document, out of scope, tool error. Fix the cause (a document, the chunking, the prompt, a tool), then add the case to the golden set so it stays fixed. Report the top causes weekly." }),
    qa("sh09", { level: "Advanced", title: "The bot gave customers wrong refund information for two hours. What do you do?", tags: ["incident"],
      answer: "1. **Contain:** turn off the refund topic with the kill switch, or fall back to links and a person. 2. **Scope:** use logs (prompt version, index version, retrieved ids) to find which conversations were affected, and when it started. 3. **Fix and verify:** find the cause (here, probably the superseded KB-002 coming back into the index), fix it, run the eval with the failing cases added. 4. **Make it right:** work with support to contact affected customers and honour what the company decides. 5. **Review without blame:** what change caused it, why the gate missed it, and which test now catches it. See [Troubleshooting](" + B + "/troubleshooting) t01." }),
    qa("sh10", { level: "Intermediate", title: "Where does the AI engineer's job end and the platform's begin?", tags: ["scope", "ai-devops"],
      answer: "The AI engineer owns the behaviour: prompts, retrieval, tools, agents, evals, guardrails and the feature's metrics. The platform side owns where it runs: model serving (vLLM and similar), GPUs and autoscaling, gateways, secrets, CI/CD pipelines and infrastructure monitoring. In small teams the same engineer often does both. For the platform side, use the [AI-DevOps workbook](/prep/ai-devops)." }),
  ],
};
