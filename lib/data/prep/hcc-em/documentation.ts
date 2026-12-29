// PREP17 — "Documentation support" (16 items): MEAT/TAMPER, what a note
// must show, and non-leading provider queries (ACDIS/AHIMA brief, 2022
// update; the brief's text itself was not read, so query items that state
// its specific rules are needs-verification).
import type { Verification, PrepSection } from "../types";
import { guideline, REVIEWED } from "./common";
import { GUIDELINES, QUERY_BRIEF, READ_ON } from "./sources";

const BRIEF: Verification = {
  status: "needs-verification",
  method: `Summarised in our own words from the principles of the ACDIS/AHIMA "Guidelines for Achieving a Compliant Query Practice — 2022 Update" (published 2022-12-14, addendum 2023-10). Its landing page was read on ${READ_ON}; the brief's full text was not, so recheck the wording against the brief.`,
  checkedOn: READ_ON,
};

export const documentation: PrepSection = {
  slug: "documentation",
  title: "Documentation support",
  intro: "What makes a documented diagnosis count: evidence it was managed (MEAT/TAMPER), the provider's own words, and compliant, non-leading queries when something is missing.",
  items: [
    {
      id: "m01", type: "qa", level: "Basic", tags: ["meat"],
      title: "What is MEAT?",
      answer: "Evidence, in the note, that the provider **managed** the condition at this visit:\n\n- **M**onitor — symptoms, progression or regression;\n- **E**valuate — test results, exam findings, response to treatment;\n- **A**ssess/Address — discussion, counselling, status (\"stable\", \"worsening\");\n- **T**reat — medicines, therapy, referral, plan.\n\nOne solid element tied to the condition is usually enough; a diagnosis with none is a list, not a managed condition. MEAT is an industry convention, not a CMS regulation.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "m02", type: "qa", level: "Basic", tags: ["tamper"],
      title: "TAMPER and other mnemonics",
      answer: "**TAMPER**: Treatment, Assessment, Monitor/Medicate, Plan, Evaluate, Referral. Some teams use **M.E.A.T.** others TAMPER or their own checklist; they all ask the same question — did the provider do something about this condition today, and did they write it down? Use your employer's rule in audits.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "m03", type: "qa", level: "Intermediate", tags: ["meat", "example"],
      title: "Supported or not? \"CHF\" in the assessment",
      answer: "**\"CHF — continue furosemide 40 mg daily, weight stable, no oedema\"** — supported (monitor + evaluate + treat).\n\n**\"PMH: CHF\"** in the past history, nothing else — **not** supported at this visit.\n\n**\"CHF\"** in the assessment with no plan, no finding, no medicine — weak: in our team we flag it for review or a documentation query, not code it automatically.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "m04", type: "qa", level: "Basic", tags: ["sources"],
      title: "Medication list, problem list, past history",
      answer: "None of these on its own supports a diagnosis. A medication list shows what the patient takes, not why; a problem list may be years old; past medical history describes the past. They are **clues** to look for the provider's assessment — never the source of the code.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "m05", type: "qa", level: "Intermediate", tags: ["signature", "authentication"],
      title: "Who must sign, and how",
      answer: "The record must be **authenticated** by the treating provider (signature with credentials, or a compliant electronic signature) and dated. An unsigned note, a note signed only by a scribe, or a provider type that is not acceptable for risk adjustment does not support a diagnosis. Late signatures and addenda must follow your organisation's and CMS's rules — and an addendum must reflect care actually given at that visit.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "m06", type: "qa", level: "Intermediate", tags: ["specificity"],
      title: "Specificity the coder may and may not add",
      answer: "**May:** take specificity from the provider's own words anywhere in the note (\"stage 3b\" in the HPI, \"diastolic\" in the plan). **May also:** BMI, ulcer depth, laterality and a few others from other clinicians' notes (FY 2027 Guidelines, Section I.B.14). **May not:** derive a stage from an eGFR, a type of heart failure from an echo, or a severity from a score.",
      sources: [GUIDELINES], verification: guideline("Section I.B.14 (documentation by clinicians other than the patient's provider)"),
    },
    {
      id: "m07", type: "qa", level: "Intermediate", tags: ["conflicting"],
      title: "Conflicting documentation",
      answer: "When two parts of the record disagree (\"CKD 3a\" in the plan, \"CKD 4\" in the problem list; or two clinicians disagree on the side), the provider is **queried** for clarification (FY 2027 Guidelines, Section I.B.14 and I.B.13 on laterality). Do not pick the one that pays more; do not pick the most recent by habit.",
      sources: [GUIDELINES], verification: guideline("Sections I.B.13 (laterality) and I.B.14"),
    },
    {
      id: "m08", type: "qa", level: "Basic", tags: ["queries"],
      title: "When to query",
      answer: "Query when the record has **clinical indicators** but the provider's documentation is missing, unclear, conflicting or incomplete: a stage, a type, a link between two conditions, a diagnosis implied by results and treatment but never stated. Do **not** query to get a diagnosis with no clinical support, or because a condition would raise the score.",
      sources: [QUERY_BRIEF], verification: BRIEF,
    },
    {
      id: "m09", type: "qa", level: "Intermediate", tags: ["queries", "non-leading"],
      title: "What makes a query non-leading?",
      answer: "A compliant query:\n\n- presents the **clinical indicators** from the record (results, findings, treatment);\n- asks an **open** question, or offers **multiple choices** that include clinically reasonable options plus \"other\" and \"unable to determine\";\n- does **not** state the financial or score impact;\n- does **not** introduce a diagnosis the indicators do not support, or suggest one answer is preferred.\n\nYes/no queries are reserved for narrow cases (for example confirming a diagnosis already documented elsewhere in the record) — not for a new diagnosis.",
      sources: [QUERY_BRIEF], verification: BRIEF,
    },
    {
      id: "m10", type: "qa", level: "Intermediate", tags: ["queries", "example"],
      title: "Rewrite a leading query",
      answer: "**Leading:** \"Patient has CKD 3. Please document CKD 3b so it is captured for risk adjustment.\"\n\n**Non-leading:** \"The note documents CKD stage 3. eGFR values this year: 41 (Mar), 39 (Jul), 42 (Oct). Please clarify the stage of chronic kidney disease, if known: stage 3a / stage 3b / other (please specify) / unable to determine.\"\n\nThe second gives facts and choices, and says nothing about payment.",
      sources: [QUERY_BRIEF], verification: BRIEF,
    },
    {
      id: "m11", type: "qa", level: "Intermediate", tags: ["queries", "retention"],
      title: "Where does a query and its answer live?",
      answer: "Follow your organisation's policy: many keep the query and the provider's response as part of the permanent record or a retained business record, so an auditor can see what was asked and why. The answer becomes valid documentation only when the provider records it (an amended note or addendum for that visit, per policy) — never the coder's notes.",
      sources: [QUERY_BRIEF], verification: BRIEF,
    },
    {
      id: "m12", type: "qa", level: "Advanced", tags: ["queries", "retrospective"],
      title: "Querying months after the visit",
      answer: "A retrospective query can only clarify what the provider **actually assessed at that visit**. Asking a provider, a year later, to add conditions that were not part of that encounter is exactly what the DOJ alleged in its 2026 Kaiser settlement (see [Audits and compliance](/prep/hcc-em/audits)). In our team retrospective queries go out only with the indicators from that date of service, and every answer is audited.",
      sources: [QUERY_BRIEF], verification: BRIEF,
    },
    {
      id: "m13", type: "qa", level: "Intermediate", tags: ["templates", "cloning"],
      title: "Templates, copy-forward and cloned notes",
      answer: "Copied-forward text (\"diabetes with neuropathy, stable\" identical in every note for two years, with no new finding) is weak evidence and an audit red flag. A diagnosis needs evidence **from this visit**. In our team we sample notes with identical assessment text and send education to the provider — we do not code from cloned text alone.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "m14", type: "qa", level: "Intermediate", tags: ["telehealth"],
      title: "Telehealth notes",
      answer: "A telehealth visit can support risk adjustment when it meets CMS's rules for an acceptable face-to-face encounter (historically: real-time audio **and** video). Check the visit type in the note and the current CMS guidance; an audio-only call has been treated differently over time — treat that rule as volatile and look it up for the year.",
      sources: [], volatile: { lastChecked: READ_ON },
      verification: { status: "needs-verification", method: `CMS's telehealth rule for risk adjustment sources was not read on ${READ_ON} (cms.gov blocked to automated fetch); recheck for the data year.`, checkedOn: READ_ON },
    },
    {
      id: "m15", type: "qa", level: "Basic", tags: ["no clinical advice"],
      title: "Coders do not make clinical calls",
      answer: "A coder does not decide that a patient \"really\" has malnutrition, or that a lab value means CKD. The coder reads, codes what is documented, and queries when indicators and documentation do not match. If a reviewer starts arguing medicine with the provider, the query process has failed.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "m16", type: "glossary", level: "Basic", tags: ["glossary"],
      title: "Documentation words",
      terms: [
        { term: "Clinical indicator", meaning: "A fact in the record (result, finding, treatment) that points to a condition." },
        { term: "Query", meaning: "A written question to the provider to clarify documentation." },
        { term: "Leading query", meaning: "One that steers the provider to a particular answer, or mentions payment." },
        { term: "Addendum", meaning: "A later, dated addition to a note by its author." },
        { term: "Authentication", meaning: "The provider's signature (wet or compliant electronic) with credentials and date." },
        { term: "Copy-forward / cloning", meaning: "Reusing earlier note text without new findings." },
        { term: "Superbill", meaning: "A charge form; not a source of diagnoses for risk adjustment." },
      ],
      sources: [], verification: REVIEWED,
    },
  ],
};
