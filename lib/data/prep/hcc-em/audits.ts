// PREP17 — "Audits and compliance" (12 items). RADV status comes from CMS
// pages only (blocked on 2026-12-29: needs-verification); the False Claims
// Act and the DOJ case are from govinfo and justice.gov, read that day.
import type { PrepSection } from "../types";
import { cmsPending, REVIEWED, sourceChecked, TEAM, raChecked } from "./common";
import { CFR_422_311, CMS_RA, DOJ_KAISER, FCA, OIG_MA, READ_ON, RATE_ANNOUNCEMENT, RA_MEMO } from "./sources";

const V = { lastChecked: READ_ON };

export const audits: PrepSection = {
  slug: "audits",
  title: "Audits and compliance",
  intro: "Who audits risk adjustment data, what they look for, and the line between compliant coding and fraud. Payment questions are answered with what is compliant — never with a way to raise a score.",
  items: [
    {
      id: "a01", type: "qa", level: "Basic", tags: ["radv"],
      title: "What is RADV?",
      answer: "**Risk Adjustment Data Validation**: CMS selects MA contracts and members, asks the plan for medical records, and checks whether each submitted HCC is supported. Unsupported HCCs become payment errors that CMS can recover. 42 CFR 422.311 (2024 edition) sets the audit and appeal process and says CMS may apply **extrapolation** to audits for payment year 2018 onwards. The **current** RADV schedule and methods change: check CMS's RADV page.",
      sources: [CFR_422_311, CMS_RA], volatile: V,
      verification: cmsPending(`42 CFR 422.311 (2024 CFR edition) was read on ${READ_ON}; the current RADV audit status and any later court or rule changes are on CMS's RADV page, not read here.`),
    },
    {
      id: "a02", type: "qa", level: "Intermediate", tags: ["oig"],
      title: "What does the OIG look for?",
      answer: "The HHS Office of Inspector General audits MA plans' diagnoses, often by **high-risk groups**: for example an acute condition (stroke, heart attack) coded in an office setting months later, a major cancer with no treatment, or a diagnosis supported only by a chart review or a health risk assessment. Read the OIG's recent MA reports for the current list.",
      sources: [OIG_MA], volatile: V,
      verification: cmsPending("The OIG audit themes are as OIG has published them; oig.hhs.gov could not be read here."),
    },
    {
      id: "a03", type: "qa", level: "Intermediate", tags: ["fca", "law"],
      title: "The False Claims Act in one paragraph",
      answer: "31 U.S.C. 3729 makes a person liable for knowingly presenting a false claim for payment to the US government, or knowingly making a false record material to one: a civil penalty per claim (inflation-adjusted) **plus three times** the government's damages. **\"Knowingly\"** covers actual knowledge, **deliberate ignorance** or **reckless disregard** of the truth, and needs **no proof of specific intent to defraud**. Submitting diagnoses you know, or should have known, are unsupported can fall under it.",
      sources: [FCA], verification: sourceChecked(`Read against 31 U.S.C. 3729(a)(1) and (b)(1) (govinfo, 2023 edition) on ${READ_ON}.`),
    },
    {
      id: "a04", type: "qa", level: "Intermediate", tags: ["doj", "case"],
      title: "A real case: what the DOJ alleged (2026)",
      answer: "On 14 January 2026 the US Department of Justice announced that Kaiser Permanente affiliates agreed to pay **$556 million** to resolve allegations that they submitted invalid diagnosis codes for MA enrollees. The government alleged they mined past records for possible diagnoses, sent **queries urging providers to add them by addenda**, often months or over a year after the visits, sometimes unrelated to the visit, set diagnosis targets and linked bonuses to them. A settlement resolves allegations; it is not a finding of liability. The lesson for coders: queries and addenda must reflect care given **at that visit**.",
      sources: [DOJ_KAISER], volatile: V, verification: sourceChecked(`Read against the DOJ press release dated 2026-01-14 on justice.gov on ${READ_ON}.`),
    },
    {
      id: "a05", type: "qa", level: "Advanced", tags: ["compliance", "raf"],
      title: "\"How do we raise our RAF scores?\"",
      answer: "**Compliant:** better **documentation of conditions the provider actually evaluates** (pre-visit lists of conditions due for assessment with their evidence), provider education on specificity, non-leading queries with clinical indicators, two-way chart reviews that **delete** unsupported codes as well as add, and audits of our own work.\n\n**Fraud risk (False Claims Act):** adding diagnoses the visit did not address, addenda long after the visit to add codes, coding from problem lists or medication lists, diagnosis targets tied to pay, add-only reviews, ignoring audit findings. The honest goal is an **accurate** score, not a higher one.",
      sources: [FCA, DOJ_KAISER], verification: sourceChecked(`The fraud-risk list follows 31 U.S.C. 3729 and the conduct the DOJ alleged in its 2026-01-14 release, both read on ${READ_ON}; the compliant list is our team's practice.`),
    },
    {
      id: "a06", type: "qa", level: "Advanced", tags: ["chart review", "unlinked"],
      title: "Unlinked chart review records",
      answer: "A chart review record (CRR) that adds a diagnosis **without tying it to a submitted encounter** is \"unlinked\". **PY2027:** the CY 2027 Rate Announcement says \"CMS is finalizing the proposal to exclude diagnoses from unlinked chart review records (CRRs), with an exception for beneficiaries who switch from one MA organization to another\". CMS's implementation memo (9 July 2026) adds:\n\n- the exclusion covers unlinked CRRs \"for 2026 dates of service\", for organisations other than PACE;\n- the exception is for members who switch to a contract \"in a different parent organization\";\n- CMS \"will delay implementation until the CY 2027 Midyear risk adjustment model run\": January–June 2027 payments (the Initial run) still include those diagnoses.\n\nOn the same timing CMS excludes diagnoses from **audio-only** services for 2026 dates of service — only when every risk adjustment eligible line on the record carries modifier 93 or FQ. Linked chart review records are not excluded. Practical effect: a diagnosis found in review counts only through the encounter that supports it.",
      sources: [RATE_ANNOUNCEMENT, RA_MEMO, OIG_MA], volatile: V,
      verification: raChecked("key changes: sources of diagnoses; dates, PACE scope, the switcher exception, the audio-only rule and the midyear timing are quoted from the CMS HPMS memo of 2026-07-09 (section III and the FAQs)"),
    },
    {
      id: "a07", type: "qa", level: "Intermediate", tags: ["internal audit"],
      title: "Internal audits: what to measure",
      answer: "Typical measures:\n\n- **HCC-level accuracy** — share of submitted HCCs the record supports;\n- **code-level accuracy**;\n- **adds and deletes** per 100 charts (a review that never deletes is a warning);\n- **query rate** and query answer rate;\n- **inter-rater reliability** between coders.\n\nIn our team the target and any tolerance are set by our compliance policy, and errors go back to the coder with the record line.",
      sources: [], verification: TEAM,
    },
    {
      id: "a08", type: "qa", level: "Intermediate", tags: ["irr"],
      title: "Inter-rater reliability",
      answer: "Two coders code the same charts blind; you compare the HCCs and codes they chose. Disagreements are discussed against the Guidelines and the record, and the agreed answer goes into the team's reference notes. It shows whether the team applies the rules the same way — the thing an auditor will test.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "a09", type: "qa", level: "Intermediate", tags: ["high-risk patterns"],
      title: "Patterns that attract auditors",
      answer: "- Acute stroke or heart attack codes in office notes months later.\n- Cancer coded as current with no treatment or surveillance documented.\n- Morbid obesity with no BMI or provider diagnosis.\n- Major depression coded from a screening score.\n- Amputation or transplant status with no supporting history.\n- Many diagnoses appearing only in a home visit health risk assessment.\n\nEach one: open the record and check the provider's words.",
      sources: [OIG_MA], volatile: V, verification: cmsPending("Patterns as OIG has reported them in MA audits; oig.hhs.gov not read here."),
    },
    {
      id: "a10", type: "qa", level: "Basic", tags: ["ethics"],
      title: "What if my manager asks me to code something unsupported?",
      answer: "Say you cannot code it without support and offer the compliant route (a non-leading query, or leave it off). Write down the request and your answer. If it continues, use your organisation's **compliance hotline** or compliance officer — that is what they exist for. Your credential's code of ethics (AAPC or AHIMA) also requires accurate coding.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "a11", type: "qa", level: "Intermediate", tags: ["delete"],
      title: "Deleting codes is part of the job",
      answer: "When a review finds a submitted diagnosis the record does not support, the plan must correct it (a delete). Under the False Claims Act, keeping money you know you were overpaid can itself be a violation, so a delete is protection, not a loss. In our team every batch report shows deletes next to adds.",
      sources: [FCA], verification: sourceChecked(`31 U.S.C. 3729(a)(1)(G) (knowingly concealing or avoiding an obligation to repay) read on ${READ_ON}.`),
    },
    {
      id: "a12", type: "qa", level: "Advanced", tags: ["radv", "interview"],
      title: "\"Walk me through preparing for a RADV audit\"",
      answer: "\"In our team we: 1) pull the sampled members' HCCs and the dates of service that supported them; 2) find the best record for each HCC — an acceptable provider, face-to-face, signed, with MEAT; 3) code each record blind, then compare with what was submitted; 4) flag HCCs with no support early, so compliance can decide on deletes; 5) package records with a cover sheet naming the page and line. We never create or amend records for the audit.\"",
      sources: [CFR_422_311], verification: TEAM,
    },
  ],
};
