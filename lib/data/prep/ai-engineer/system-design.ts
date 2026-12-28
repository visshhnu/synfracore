// AI Engineer workbook: system design, five worked designs on the
// SynfraCore helpdesk. Numbers are made up for the exercise and say so.
import type { PrepSection } from "../types";
import { note } from "./sources";

const B = "/prep/ai-engineer";

export const systemDesign: PrepSection = {
  slug: "system-design",
  title: "System design",
  intro: "Five AI system designs at interview depth, all for the SynfraCore helpdesk of SynfraNotes. Each follows the order to use aloud: requirements and numbers, then the design, then evaluation, failure modes and trade-offs. Model serving and infrastructure are in the AI-DevOps workbook.",
  items: [
    note("sd01", { level: "Intermediate", title: "A helpdesk RAG bot", tags: ["design", "rag"],
      body: [
        { md: "**Requirements.** Customers ask about SynfraNotes in the help widget, in English and Hinglish. About 30,000 questions a month (made-up number), answers in under 5 seconds with citations, hand over to a person for billing disputes and anything the bot can't answer. Plans differ (Free, Pro, Team), so answers depend on the customer's plan. Never promise refunds." },
        { table: { columns: ["Part", "Choice", "Why"], rows: [
          ["Ingest", "Articles split by heading, title kept on each chunk; id, version, status, audience and plan stored", "Filters and citations need the metadata (rg03, rg12)"],
          ["Retrieval", "Hybrid: BM25 plus embeddings, fused with RRF; filter on status = current, audience = customer, plan", "Paraphrases and exact terms both matter (rg08); access control in the index (rg13)"],
          ["Generation", "Mid-size model; system prompt and tools cached; answer JSON with cited ids", "Validated before display (gr06)"],
          ["Checks", "Citation ids among retrieved; no refund promise; canary check; scope rule", "Cheap code checks catch the costly failures"],
          ["Handover", "Button always visible; automatic when nothing relevant is found or on billing disputes", "A wrong answer costs more than a ticket"],
          ["Observability", "Request, prompt version, retrieved ids, tokens, latency, feedback", "Every bad answer can be traced (sh03)"],
        ] } },
        { md: "**Evaluation.** A golden set from real questions with must-include facts, expected sources and behaviour (answer, decline, hand over); recall@3 for retrieval; CI gate on regressions ([Evaluation](" + B + "/evaluation) ev07). **Failure modes:** outdated article retrieved (status filter), wrong plan (plan filter), indirect injection from community posts (exclude or mark untrusted), cost spike (rate limits and spend alerts). **Trade-off to mention:** long context would fit this small help centre, but RAG gives filtering, citations and lower cost per answer ([Prompting](" + B + "/prompting) pc10)." },
      ] }),
    note("sd02", { level: "Advanced", title: "A ticket-triage agent with tools", tags: ["design", "agents"],
      body: [
        { md: "**Requirements.** About 2,000 new tickets a day (made-up). For each: label the category and urgency, link the customer's account and plan, find related known issues, draft a first reply for a support agent, and route it to the right queue. Nothing is sent to the customer without a person. Must finish within a minute of arrival." },
        { table: { columns: ["Part", "Choice", "Why"], rows: [
          ["Shape", "A workflow with one agent step: classify (small model) → look up account (code) → agent drafts the reply with read-only tools → route (code)", "Fixed steps in code where the order is known (ag01)"],
          ["Tools", "`search_docs`, `get_ticket`, `get_account` (read), `draft_reply` (writes a draft only)", "Least privilege: no refund or send tool (gr10)"],
          ["Scope", "Organisation taken from the ticket record by the server, not from the model", "No cross-tenant reads (mc09)"],
          ["Limits", "Max 6 turns, token budget, repeated-call check, per-tool timeouts", "No runaway runs (ag03, ag08)"],
          ["Human step", "Support agent edits and sends; refunds need approval", "Excessive agency is the top risk (ag11)"],
          ["Queue", "Tickets processed from a queue with retries and a dead-letter queue", "A provider outage delays, not loses, tickets"],
        ] } },
        { md: "**Evaluation.** Labelled historical tickets for category and urgency accuracy (confusion matrix per class), plus a rubric for drafts reviewed by support leads; track how much agents edit drafts. **Failure modes:** wrong urgency on outages (escalation rule in code on keywords and plan), loops (limits), injected instructions in ticket text (tickets are untrusted data). **Trade-off:** a single agent with all steps is less code but harder to test and costs more turns." },
      ] }),
    note("sd03", { level: "Advanced", title: "Document processing with human review", tags: ["design", "extraction"],
      body: [
        { md: "**Requirements.** Team-plan customers upload purchase orders and GST invoices (PDFs and scans, made-up volume of 5,000 a month) to set up billing. Extract the legal name, GSTIN, billing address, plan and seat count into the billing system. Accuracy matters more than speed; a person reviews anything uncertain." },
        { table: { columns: ["Step", "Choice", "Why"], rows: [
          ["Intake", "File type and size checks; virus scan; stored encrypted with the tenant id", "Untrusted uploads"],
          ["Text", "Text layer for digital PDFs; a vision-capable model or OCR for scans", "Cheaper path first"],
          ["Extract", "Model with structured output to a schema; each field with the source snippet", "Reviewers can check quickly"],
          ["Validate", "Code checks: GSTIN format and checksum, seat count is a positive integer, plan exists", "Rules a regex can check never go to a judge"],
          ["Review", "Low confidence or a failed check goes to a review queue; reviewer corrects in a side-by-side view", "People handle the hard 10%"],
          ["Learn", "Corrections stored as labelled examples for the eval set", "The eval set grows from real errors"],
        ] } },
        { md: "**Evaluation.** Field-level accuracy on a labelled set, by document type; share sent to review; review time. **Failure modes:** a low-quality scan (route to review), an instruction hidden in a document (it's data; the extractor has no tools), wrong tenant (ids from the upload session). **Trade-off:** sending every document to review is safe but slow; set the threshold from the measured error rate and the cost of a wrong invoice." },
      ] }),
    note("sd04", { level: "Advanced", title: "An internal knowledge assistant for support staff", tags: ["design", "rag", "permissions"],
      body: [
        { md: "**Requirements.** Support staff ask about internal runbooks, past incidents and policies (including the refund-limit runbook customers must never see). Answers must respect each person's access (team, region, seniority), cite sources and work across documents in several systems." },
        { table: { columns: ["Part", "Choice", "Why"], rows: [
          ["Connectors", "Read-only MCP servers per source system, each enforcing the caller's identity", "One protocol; permissions stay with the source (mc08)"],
          ["Index", "Per-document access lists copied into chunk metadata and refreshed on change", "Filter at query time on the person's groups (rg13)"],
          ["Identity", "The assistant acts as the signed-in employee, never as a super-user service account", "Avoids the confused-deputy problem"],
          ["Answer", "Citations with links back to the source system", "Staff verify before acting"],
          ["Audit", "Who asked what, which documents were used", "Internal data needs an audit trail"],
        ] } },
        { md: "**Failure modes:** stale access lists (sync on change, and re-check access when opening a cited document), a leaked runbook through a customer-facing bot (separate index or audience filter), over-broad service credentials. **Trade-off:** live search in each system is always current but slow; a shared index is fast but must copy permissions correctly." },
      ] }),
    note("sd05", { level: "Advanced", title: "An eval and release platform for prompts and models", tags: ["design", "evaluation", "release"],
      body: [
        { md: "**Requirements.** Several teams change prompts, retrieval settings and models every week. Every change must be tested against its feature's golden set before release, with results comparable over time and costs capped." },
        { table: { columns: ["Part", "Choice", "Why"], rows: [
          ["Registry", "Prompts and configs in the repository with name, version and hash", "Changes are reviewed and traceable (sh07)"],
          ["Datasets", "Versioned golden sets per feature, with must-never-fail groups", "A fair comparison needs a fixed set"],
          ["Runners", "Cheap code checks on every pull request; judge and multi-run on release; batch API for big runs", "Speed in CI, depth before release, half price for bulk"],
          ["Gate", "Block on any must-never-fail regression or a pass rate under the floor", "Averages hide regressions (ev05, ev07)"],
          ["Results", "Stored per run: config hash, model, scores, cost, per-item outputs", "Trends and audits"],
          ["Rollout", "Flags, shadow mode, gradual rollout with online metrics", "Offline evals don't see everything (sh02)"],
        ] } },
        { md: "**Failure modes:** a golden set that drifts from real traffic (refresh from production failures, [Troubleshooting](" + B + "/troubleshooting) t04), flaky judge scores (calibrate, repeat runs), eval cost growing with every team (budgets per run). **Trade-off:** a shared platform takes effort to build, but stops each team writing its own half-tested scripts." },
      ] }),
  ],
};
