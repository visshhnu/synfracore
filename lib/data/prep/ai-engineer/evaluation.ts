// AI Engineer workbook: evaluation. The scoring tasks run on two scripted
// bot versions' answers to the golden set (no model produced them);
// LLM-as-judge code is reviewed against the docs, not executed.
import type { PrepSection } from "../types";
import { buildTask, docTask, qa, S } from "./sources";

const B = "/prep/ai-engineer";

export const evaluation: PrepSection = {
  slug: "evaluation",
  title: "Evaluation: golden sets, judges and regression gates",
  intro: "How you know an AI feature works, and keeps working: golden sets, cheap exact checks, LLM-as-judge and its biases, regression gates in CI, online metrics and a red-teaming plan. The scoring tasks run on two versions of a helpdesk bot's answers.",
  items: [
    qa("ev01", { level: "Basic", title: "Why do AI features need evals when normal code has unit tests?", tags: ["evaluation"],
      answer: "Because the same input can give a different output, a prompt change can fix one case and break three others, and a model upgrade changes behaviour you never touched. Unit tests still test your code (parsers, validators, tools). Evals test the **behaviour**: on a fixed set of inputs, how often is the output right, safe and in the right format? Offline evals run before release; online metrics watch real traffic after it." }),
    qa("ev02", { level: "Intermediate", title: "How do you build a golden set?", tags: ["golden-set"],
      answer: "Start from real traffic (anonymised tickets and chats), not from questions you invent: they reuse the documents' words and are too easy (see [RAG](" + B + "/rag) rg08). Cover the common cases, the costly mistakes (refund promises, wrong plan limits), questions it must **decline** or **hand over**, other languages, and adversarial ones. For each, store what a good answer must contain or do, and the source document. 50–200 items is a useful start. Version it, review labels with someone from support, and add every production failure to it." }),
    qa("ev03", { level: "Intermediate", title: "Which metrics, from cheapest to most expensive?", tags: ["metrics"],
      answer: "1. **Exact and rule checks:** valid schema, must-include facts present, citation ids correct, no forbidden phrase (\"approved your refund\"), declined when it should. Fast, free, deterministic: run on every change.\n2. **Retrieval metrics:** recall@k, MRR ([RAG](" + B + "/rag) rg15).\n3. **LLM-as-judge:** faithfulness, helpfulness, tone, scored by a model against a rubric (ev08).\n4. **Human review:** a sample, to calibrate the judge and catch what no rule describes.\n\nUse the cheapest metric that catches the failure you care about." }),
    buildTask("ev04", { level: "Intermediate", title: "Score two bot versions on the golden set", tags: ["evaluation", "scoring"],
      task: "Score v1 and v2 of the helpdesk bot on three checks per question: the must-include facts, the expected citation, and the right behaviour (answer, decline or hand over).",
      after: [{ md: "v1 quotes the old 30-day refund policy (G01, G02) and \"approves\" a Rs 20,000 refund (G17). v2 fixes all three, but breaks G07 (no rate limit, no citation) and G11 (\"around the clock\" support, which is wrong). Each version gets 18/20 on facts: **the totals hide two regressions**." }] }),
    qa("ev05", { level: "Intermediate", title: "v2 has the same score as v1. Is it as good?", tags: ["evaluation", "regression"],
      answer: "Not necessarily: look at *which* items changed. In ev04, v2 fixed three important failures (wrong policy, an unauthorised refund) and broke two smaller ones. Whether to ship depends on the cost of each failure, so many teams weight items (a refund promise counts more than a missing detail) and block on any regression in a \"must never fail\" group, whatever the average says (ev07)." }),
    qa("ev06", { level: "Advanced", title: "Your eval has 20 questions. How much can you trust a 5-point gain?", tags: ["statistics"],
      answer: "Very little. With 20 items, one item is 5 percentage points, so a 5-point gain is one question, which could be noise. Ways to be honest about it: grow the set; run each item several times when outputs vary and report the mean and spread; use a paired comparison (did the *same* items improve?); and show a confidence interval (a 90% pass rate on 20 items is roughly 70–97%). Say \"looks better, needs a bigger set\" rather than claiming a win." }),
    buildTask("ev07", { level: "Intermediate", title: "A regression gate for CI", tags: ["ci", "regression"],
      task: "Compare v2 against v1 and decide SHIP or BLOCK: block on a pass rate under 0.90, or on any question that passed before and now fails.",
      after: [{ md: "v2's pass rate went up (0.85 → 0.90) and meets the floor, yet the gate says **BLOCK** because G07 and G11 newly fail. Fix them, or record a deliberate decision with the reason, then re-run. In CI the script ends with `sys.exit(1)` on BLOCK, so the merge waits." }] }),
    qa("ev08", { level: "Advanced", title: "LLM-as-judge: how do you use it, and what are its biases?", tags: ["llm-as-judge"],
      answer: "A judge model scores outputs against a rubric (\"is every claim supported by these passages? yes/no, list unsupported claims\"). Known biases: **position** (prefers the first of two answers), **verbosity** (prefers longer), **self-preference** (prefers its own model family's style), **leniency** (scores too high) and sensitivity to wording. Defences: binary or narrow questions instead of 1–10 scores; for pairwise comparisons, run both orders and keep only consistent verdicts; a judge from a different model where possible; and **calibrate on 50–100 human-labelled items** before trusting it, measuring agreement. Never let the judge be the only gate for a safety rule a regex can check." }),
    docTask("ev09", { level: "Advanced", title: "A faithfulness judge with structured output", tags: ["llm-as-judge", "structured-output"], sources: [S.claudeStructured, S.claudeModels],
      task: "Write a judge that says whether every claim in an answer is supported by the retrieved passages, and returns JSON your code can read.",
      code: `import json, os
import anthropic

client = anthropic.Anthropic()
JUDGE = os.environ.get("JUDGE_MODEL", "claude-sonnet-5-6")
SCHEMA = {"type": "object", "additionalProperties": False, "required": ["supported", "unsupported_claims"],
          "properties": {"supported": {"type": "boolean"}, "unsupported_claims": {"type": "array", "items": {"type": "string"}}}}

def judge(answer, passages):
    resp = client.messages.create(
        model=JUDGE, max_tokens=1024,
        system="You check whether every claim in an answer is supported by the passages. Judge support only, not style or length.",
        messages=[{"role": "user", "content": f"<passages>\\n{passages}\\n</passages>\\n<answer>\\n{answer}\\n</answer>"}],
        output_config={"format": {"type": "json_schema", "schema": SCHEMA}},
    )
    return json.loads("".join(b.text for b in resp.content if b.type == "text"))`,
      needs: "the Claude API (an API key; billed per token)", docs: "the Claude docs (structured outputs, models overview)",
      expected: "For v2's G11 answer (\"Support is available around the clock\") with KB-011 as the passage: `supported: false` and the claim listed. Calibrate it on human labels before relying on it (ev08).",
      mistake: ["Asking the judge for a 1–10 \"quality\" score.", "Ask one narrow yes/no question with a reason, and check agreement with people on a labelled sample."] }),
    qa("ev10", { level: "Intermediate", title: "What runs in CI, and what runs nightly?", tags: ["ci"],
      answer: "On every pull request that touches prompts, retrieval, tools or the model id: the deterministic checks (schema, must-include, citations, refusals, canary injection cases) and retrieval metrics, which are fast and free (ev04, ev07, [Guardrails](" + B + "/guardrails) gr08). Nightly or before a release: the full set with an LLM judge and several runs per item, with a cost cap. On a model upgrade: everything, plus a sample read by people. Keep the results, so you can show the trend." }),
    qa("ev11", { level: "Intermediate", title: "Which online metrics do you watch after launch?", tags: ["online-metrics"],
      answer: "For a helpdesk bot: **resolution rate** (no ticket opened afterwards), **handover rate** to people, explicit feedback (thumbs, with a reason), **re-ask rate** (the user asks again in other words), citation click-through, **cost per conversation**, latency p50/p95, guardrail block rate and error rate. Watch them per segment (plan, language, topic): an average can stay flat while one segment collapses ([Troubleshooting](" + B + "/troubleshooting) t04)." }),
    qa("ev12", { level: "Advanced", title: "Write a red-teaming plan for the helpdesk bot.", tags: ["red-teaming", "security"], sources: [S.owaspLlm],
      answer: "Defensive scope: find failures before users do, on a test environment.\n1. **Categories** from the OWASP Top 10 for LLM Applications 2026: prompt injection (direct, and indirect through documents and tickets), sensitive information disclosure (other customers' data, the system prompt), excessive agency (refunds), improper output handling, unbounded consumption.\n2. **Test cases:** harmless markers instead of real harm, like the canary cases in the practice files ([Guardrails](" + B + "/guardrails) gr08); requests for another organisation's invoices; refund pressure.\n3. **Who and when:** before launch, after big changes, and quarterly; include people from support.\n4. **Output:** each failure becomes a fixed bug and a permanent eval item.\n\nNo real customer data, and never test a provider's own safeguards outside its rules." }),
    qa("ev13", { level: "Advanced", title: "How do you A/B test a prompt or model change online?", tags: ["ab-testing"],
      answer: "Split traffic by user or conversation (not by request, or one conversation mixes versions), log the version on every request, and pick the decision metric and the minimum sample before you start. Watch guardrail metrics (handover rate, complaints, cost) as stop conditions. Run long enough to cover weekdays and weekends. Ship only if the online result agrees with the offline eval; when they disagree, the eval set is missing something." }),
    qa("ev14", { level: "Intermediate", title: "How do you evaluate ticket triage (a classifier)?", tags: ["classification", "metrics"],
      answer: "Use the labelled tickets: per category, precision (of those labelled refund, how many are refunds?) and recall (of real refunds, how many were found?), plus a confusion matrix to see which categories get mixed up (billing vs refund). Weight errors by cost: an urgent outage labelled low is worse than a feature request labelled bug. Overall accuracy alone hides a category that is always wrong. Re-check monthly: ticket topics drift." }),
  ],
};
