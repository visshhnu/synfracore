// SRE workbook: postmortems. Concepts read against the Google SRE book and
// workbook, in our own words. The worked example is fictional.
import type { PrepSection } from "../types";
import { S, checked, note, qa } from "./sources";

export const postmortems: PrepSection = {
  slug: "postmortems",
  title: "Postmortems",
  intro: "A postmortem turns an outage into fixes that stick. It is blameless, it has a timeline built from evidence, and its action items have owners and dates. The worked example is a fictional incident on the practice service.",
  items: [
    qa("pm01", { level: "Basic", title: "Blameless: what it means and why", tags: ["postmortems", "blameless", "culture"], sources: [S.bookPostmortem, S.wbPostmortem],
      v: checked("Read on 2027-01-02: Google SRE book, Postmortem Culture (blameless postmortems focus on contributing causes, not on people); SRE workbook, Postmortem Culture."),
      answer: "**Blameless** means the postmortem asks *what* let the failure happen, not *who* did it. People acted on the information and tools they had; if one command could take payments down, the system allowed it.\n\nWhy it works: if people are punished for mistakes, they hide them, and you lose the facts you need to fix the system. Blameless is **not** \"no accountability\": teams are still accountable for fixing what they find.\n\nIn writing: \"the deploy pipeline allowed a config with no validation to reach all regions at once\", not \"engineer X pushed a bad config\"." }),
    note("pm02", { level: "Intermediate", title: "A postmortem template", tags: ["postmortems", "template"], sources: [S.bookPostmortem, S.wbPostmortem],
      v: checked("Read on 2027-01-02: Google SRE book and workbook, Postmortem Culture (example postmortem structure)."),
      body: [
        { code: { label: "Postmortem template (Markdown)", lang: "markdown", code: "# <Title: what users saw>\nStatus: draft | in review | final      Owner: <role>      Date: <YYYY-MM-DD>\n\n## Summary\nTwo or three sentences: what happened, impact, how it was fixed.\n\n## Impact\nUsers affected, duration, error budget spent (minutes or requests), money or SLA effect.\n\n## Timeline (UTC)\nDetection, declaration, each key decision, mitigation, resolution.\n\n## Contributing factors\nWhat made this possible, and what made it worse or longer. No names.\n\n## What went well / what went badly / where we were lucky\n\n## Action items\n| Action | Type (prevent / detect / mitigate) | Owner | Due | Ticket |\n\n## Supporting data\nGraphs, logs, links to the incident document." } },
        { md: "\"Where we were lucky\" is the most useful heading: it finds the next outage before it happens." },
      ] }),
    qa("pm03", { level: "Intermediate", title: "Contributing factors, not one root cause", tags: ["postmortems", "root-cause"], sources: [S.bookPostmortem],
      answer: "Real outages almost never have one cause. A certificate expired (**trigger**), but also: renewal was manual, the expiry alert went to a mailbox nobody reads, the service had no fallback, and the runbook was out of date.\n\nAsk \"why\" several times, but branch: each answer may have two or three reasons. List them all as **contributing factors**, then pick actions for the ones that give the most protection.\n\nA postmortem that stops at \"human error\" has stopped too early: ask why the system let the error through and why nobody noticed sooner." }),
    qa("pm04", { level: "Intermediate", title: "Building the timeline from evidence", tags: ["postmortems", "timeline"], sources: [S.wbPostmortem],
      answer: "Start from the incident document and chat, then check every time against **evidence**: alert fire times, deploy logs, graphs, audit logs. People's memory of times is usually wrong by minutes.\n\nKey points to include:\n- when the problem **started** (from the SLI graph, often before the page),\n- when it was **detected** (the page, or a customer report),\n- when it was **declared**, **mitigated** and **resolved**.\n\nThe gaps are the findings: start-to-detect is an alerting problem (al08), detect-to-mitigate is a runbook or tooling problem. Use UTC throughout." }),
    qa("pm05", { level: "Intermediate", title: "Action items that actually get done", tags: ["postmortems", "action-items"], sources: [S.wbPostmortem],
      v: checked("Read on 2027-01-02: Google SRE workbook, Postmortem Culture (action items need owners, priorities and tracking)."),
      answer: "Good action items are **specific, owned, dated and tracked** in the normal ticket system, not only in the document.\n\n- Bad: \"Improve monitoring.\" Good: \"Alert on certificates expiring within 14 days for every public endpoint (owner: platform team, due 15 Feb).\"\n- Mix the types: **prevent** (automate renewal), **detect** (the expiry alert), **mitigate** (a runbook step to swap certificates in 5 minutes).\n- Fewer is better: five done beats twenty open.\n- Review open postmortem actions in a regular meeting; the error-budget policy can make them top priority when the budget is spent (error-budgets section)." }),
    note("pm06", { level: "Advanced", title: "Worked example: the expired certificate", tags: ["postmortems", "example"], sources: [],
      body: [
        { md: "**Fictional incident on the practice service.** Use it to practise writing one yourself." },
        { md: "**Summary.** The certificate on the ledger's internal endpoint expired at 00:00 UTC. The payments API could not reach the ledger; 100% of card payments failed for 47 minutes until a new certificate was installed.\n\n**Impact.** 47 minutes of full outage. With a 99.9% availability SLO over 30 days (43.2 minutes of budget: see eb02), this one incident spent more than the whole month's budget." },
        { table: { columns: ["Time (UTC)", "Event"], rows: [
          ["00:00", "Certificate expires; payments start failing (seen later on the SLI graph)"],
          ["00:03", "PaymentsFastBurn pages the on-call SRE"],
          ["00:09", "Incident declared, SEV1; no recent deploys found"],
          ["00:21", "Ledger logs show TLS handshake failures; certificate expiry found"],
          ["00:38", "New certificate issued by hand; waiting for the config to roll out"],
          ["00:47", "Payments succeed again; short-window burn clears at 00:53; resolved"],
        ] } },
        { md: "**Contributing factors.** Renewal was manual and tracked in a calendar. The expiry warning went to a shared mailbox. The runbook had no certificate step. Rolling out a certificate took a full config deploy.\n\n**Lucky.** It happened at night, with low traffic.\n\n**Actions.** Automated renewal (prevent); an alert on any certificate expiring within 14 days (detect); a certificate-swap runbook step and a fast path to reload certificates without a full deploy (mitigate)." },
      ] }),
    qa("pm07", { level: "Basic", title: "When a postmortem is required", tags: ["postmortems", "policy"], sources: [S.bookPostmortem, S.wbPolicy],
      v: checked("Read on 2027-01-02: Google SRE book, Postmortem Culture (triggers for a postmortem); SRE workbook, example error budget policy."),
      answer: "Agree the triggers in advance, so nobody argues about it after a bad night. Typical triggers:\n\n- any SEV1 or SEV2,\n- user-visible downtime or degradation over a set threshold,\n- a single incident that spends a large share of the error budget (the workbook's example policy: more than 20% of the budget over four weeks),\n- any data loss,\n- an on-call engineer or a stakeholder asks for one.\n\nAnyone may ask for a postmortem; a near miss can deserve one too (pm08)." }),
    qa("pm08", { level: "Advanced", title: "Near misses and learning reviews", tags: ["postmortems", "learning"], sources: [S.bookPostmortem],
      answer: "A **near miss** is an incident that almost happened: the backup that had been failing silently for a month, found by luck before it was needed; a bad config caught by one engineer's eye in review.\n\nThey are the cheapest lessons: same findings, zero user impact. Write a short review for them too.\n\nSome teams also run **learning reviews** that look at how work normally succeeds (why the on-call engineer knew to check the ledger first), not only at failures. It finds knowledge that lives only in a few people's heads." }),
    qa("pm09", { level: "Intermediate", title: "Sharing postmortems and spotting trends", tags: ["postmortems", "sharing"], sources: [S.bookPostmortem, S.wbPostmortem],
      answer: "- **Share widely:** a postmortem read only by the team that wrote it protects only that team. Publish internally, present the interesting ones, keep a searchable archive.\n- **Tag them** (trigger type, service, contributing factor: \"config change\", \"certificate\", \"dependency\", \"capacity\").\n- **Look for trends** every quarter: if 40% of incidents start at a config push, the fix is safer config rollout (rd18), not 40 separate action items.\n- Track time to detect and time to mitigate across incidents; they show whether reliability work is paying off." }),
    qa("pm10", { level: "Intermediate", title: "Common postmortem mistakes", tags: ["postmortems", "mistakes"], sources: [],
      answer: "- **Naming a person** as the cause, or \"human error\" as the root cause.\n- **Written a month later,** when nobody remembers; aim for a draft within a few working days.\n- **Vague actions** with no owner or date, never tracked.\n- **Only \"prevent\" actions,** no detection or mitigation improvements.\n- **Timeline from memory** instead of evidence.\n- **No review:** nobody outside the team reads it, so nobody else learns.\n- **Too long:** the summary must say what happened in three sentences." }),
  ],
};
