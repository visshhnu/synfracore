// PREP17 — "E/M foundations" (16 items). CPT code numbers with our OWN short
// descriptions; no AMA descriptor or guideline text is copied — for the
// exact wording, see the CPT code book. Rules are summarised from the AMA's
// public 2023 E/M guideline PDF and the PFS rules (sources.ts).
import type { PrepSection } from "../types";
import { cmsPending, REVIEWED, sourceChecked } from "./common";
import { dataLevel, mdmLevel, OFFICE_TIME_MIN } from "./em";
import { AMA_EM, AMA_EM_2023, PFS_2020_PROPOSED, PFS_2023, PFS_2027, READ_ON } from "./sources";

const AMA = sourceChecked(`Summarised in our own words from the AMA's public CPT E/M guideline PDF (changes effective 2023-01-01), read on ${READ_ON}; see the CPT code book for the exact text.`);

// The worked example below is computed, so the page can never disagree with em.ts.
const exData = dataLevel({ tests: 2, historian: false, interpretation: false, discussion: false });
const exMdm = mdmLevel({ problems: "moderate", data: exData, risk: "moderate" });

export const emFoundations: PrepSection = {
  slug: "em-foundations",
  title: "E/M foundations",
  intro: "Office and outpatient evaluation and management (E/M) levels: new or established, MDM's three elements and the 2-of-3 rule, and total time. Code numbers only, in our own words — the exact descriptors are in the CPT code book.",
  items: [
    {
      id: "e01", type: "note", level: "Basic", tags: ["codes"],
      title: "The office visit codes (our short descriptions)",
      body: [
        { table: { columns: ["Code", "Patient", "Level (by MDM)", "Or total time at least"], rows: [
          ["99202", "New", "Straightforward", `${OFFICE_TIME_MIN["99202"]} min`],
          ["99203", "New", "Low", `${OFFICE_TIME_MIN["99203"]} min`],
          ["99204", "New", "Moderate", `${OFFICE_TIME_MIN["99204"]} min`],
          ["99205", "New", "High", `${OFFICE_TIME_MIN["99205"]} min`],
          ["99211", "Established", "May not need a practitioner (clinical staff visit); no MDM or time level", "—"],
          ["99212", "Established", "Straightforward", `${OFFICE_TIME_MIN["99212"]} min`],
          ["99213", "Established", "Low", `${OFFICE_TIME_MIN["99213"]} min`],
          ["99214", "Established", "Moderate", `${OFFICE_TIME_MIN["99214"]} min`],
          ["99215", "Established", "High", `${OFFICE_TIME_MIN["99215"]} min`],
        ] } },
        { md: "Our descriptions, not the AMA's. The CY 2027 PFS rule quotes the current CPT wording for 99203, 99212, 99213 and 99215 (minimum time \"must be met or exceeded\"); the other minimums are the start points of the ranges quoted in earlier PFS rules. See the CPT code book." },
      ],
      sources: [PFS_2027, PFS_2023, PFS_2020_PROPOSED], volatile: { lastChecked: READ_ON },
      verification: sourceChecked(`Code numbers and minimum times read on ${READ_ON} against the descriptors quoted in the CY 2027 PFS final rule (99203, 99212, 99213, 99215), the CY 2023 final rule (99205, 99214) and the CY 2020 proposed rule (99202, 99204); the table is generated from em.ts.`),
    },
    {
      id: "e02", type: "qa", level: "Basic", tags: ["new vs established"],
      title: "New or established patient?",
      answer: "**Established** if the patient got a professional service from this practitioner, or one of the **exact same specialty and subspecialty in the same group practice**, within the past **three years**. Otherwise **new**. A different specialty in the same group can see the patient as new. Advanced practice providers working with physicians count as the same specialty as the physician.",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e03", type: "qa", level: "Basic", tags: ["mdm", "time"],
      title: "Two ways to pick the level",
      answer: "For office and outpatient visits the level is chosen by **MDM** or by **total practitioner time on the date of the encounter** — whichever the note supports. History and examination are done as \"medically appropriate\" but do not set the level. When time is used, the total time must be documented.",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e04", type: "qa", level: "Basic", tags: ["mdm"],
      title: "The 2-of-3 rule",
      answer: "MDM has three elements: **problems** addressed, **data** reviewed and analysed, and **risk** of the management. To reach a level, **two of the three** elements must meet or exceed it. A quick way: put the three levels in order and take the **middle** one. Example: problems moderate, data " + exData + ", risk moderate → **" + exMdm + "**.",
      sources: [AMA_EM_2023], verification: sourceChecked(`Rule summarised from the AMA 2023 E/M guideline PDF (Table 1) read on ${READ_ON}; the example is computed by em.ts on every build.`),
    },
    {
      id: "e05", type: "qa", level: "Intermediate", tags: ["problems"],
      title: "Problems: what each level looks like",
      answer: "- **Minimal:** one self-limited or minor problem.\n- **Low:** two or more minor problems; or one stable chronic illness; or one acute uncomplicated illness or injury.\n- **Moderate:** a chronic illness with exacerbation, progression or treatment side effects; or two or more stable chronic illnesses; or an undiagnosed new problem with uncertain prognosis; or an acute illness with systemic symptoms; or an acute complicated injury.\n- **High:** a chronic illness with severe exacerbation or side effects; or an acute or chronic illness or injury that threatens life or bodily function.\n\n\"Not at treatment goal\" counts as progression.",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e06", type: "qa", level: "Intermediate", tags: ["problems", "addressed"],
      title: "When is a problem \"addressed\"?",
      answer: "When it is **evaluated or treated** at the visit by the practitioner reporting the service. A note that another practitioner manages it, or a mere mention without assessment, does not count. A referral **without** evaluation does not count; a decision not to treat after weighing it does. Note the link to risk adjustment: the same \"addressed\" idea is what MEAT looks for.",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e07", type: "qa", level: "Intermediate", tags: ["data"],
      title: "Data: counting tests and documents",
      answer: "Category 1 counts each **unique** item: each unique test ordered, each unique test result reviewed, each unique source's external notes reviewed. A test **ordered** includes its later review: count it once (at the visit where it was ordered). Low (limited) needs 2 Category 1 items or an independent historian; moderate needs 3 Category 1 items (an independent historian counts as one) **or** one of the other two categories; high needs two of the three categories.",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e08", type: "qa", level: "Intermediate", tags: ["data"],
      title: "Historian, interpretation, discussion",
      answer: "- **Independent historian:** someone other than the patient (a parent, carer, spouse) gives the history because the patient cannot, or not reliably.\n- **Independent interpretation:** the practitioner reads a test (for example an ECG or X-ray image) that is **not separately reported** by them. A result-only lab value is not an interpretation.\n- **Discussion of management:** a real two-way exchange with an external physician or appropriate source about this patient (not just sending notes), not separately reported.",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e09", type: "qa", level: "Intermediate", tags: ["risk"],
      title: "Risk: examples by level",
      answer: "- **Minimal/low:** rest, fluids, over-the-counter medicine, minor tests.\n- **Moderate:** **prescription drug management**; decision on minor surgery with risk factors, or elective major surgery without them; diagnosis or treatment significantly limited by **social determinants of health**.\n- **High:** drug therapy requiring **intensive monitoring for toxicity**; decision on elective major surgery with risk factors or emergency major surgery; decision on **hospitalisation** or escalation of care; decision not to resuscitate or to de-escalate because of poor prognosis; parenteral controlled substances.\n\nRisk is about the options **considered**, not only the one chosen.",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e10", type: "qa", level: "Intermediate", tags: ["time"],
      title: "What counts towards total time",
      answer: "**Counts** (practitioner's own time on the date, face-to-face or not): preparing (reviewing tests), reviewing separately obtained history, the exam, counselling and educating, ordering, referring and communicating with other professionals (not separately reported), documenting, independently interpreting and communicating results, care coordination.\n\n**Does not count:** clinical staff time, travel, general teaching, and time on other services reported separately. For a shared visit, count overlapping time once.",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e11", type: "qa", level: "Basic", tags: ["99211"],
      title: "99211 is different",
      answer: "99211 is the established-patient visit that may not need a physician or other QHP present — often a nurse visit (for example a blood pressure check under the practitioner's supervision). MDM does not apply to it, and it has no time threshold. It is not \"99212 minus a bit\".",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e12", type: "qa", level: "Intermediate", tags: ["2023 changes"],
      title: "Beyond the office: the 2023 changes",
      answer: "From **2023**, hospital inpatient and observation care (99221–99223, 99231–99239), consultations, emergency department, nursing facility and home or residence services also level by **MDM or time** (ED by MDM only), like office visits since 2021. The separate observation codes **99217–99220** and the lowest consultation codes **99241 and 99251** were **deleted**. Any lesson that still says hospital visits need \"3 key components\" is out of date.",
      sources: [AMA_EM_2023], verification: AMA,
    },
    {
      id: "e13", type: "qa", level: "Advanced", tags: ["split/shared"],
      title: "Split or shared visits (Medicare)",
      answer: "In a facility setting (for example a hospital), when a physician and an NPP both see the patient, Medicare pays the visit under the practitioner who performs the **substantive portion** — more than half the total time, or a substantive part of the MDM — with a modifier (FS) on the claim. The CY 2027 PFS final rule does not change this policy (no 2027 change found in its text). Office (non-facility) visits follow incident-to rules instead.",
      sources: [PFS_2027], volatile: { lastChecked: READ_ON },
      verification: cmsPending(`The substantive-portion definition is from earlier PFS rules not read here; the CY 2027 final rule was searched on ${READ_ON} and has no split/shared change.`),
    },
    {
      id: "e14", type: "qa", level: "Basic", tags: ["documentation"],
      title: "What a levellable note shows",
      answer: "For MDM: each problem with its status and plan, each test ordered or reviewed (named), outside records reviewed (whose), who gave the history, and the management options with their risk. For time: the **total minutes** on the date and what they were spent on. Numbers alone (\"99214\") or a template score are not documentation.",
      sources: [AMA_EM], verification: REVIEWED,
    },
    {
      id: "e15", type: "qa", level: "Intermediate", tags: ["teaching aid"],
      title: "The teaching aid on this page",
      answer: "This workbook levels every practice chart with a small function: judge each MDM element, take the **middle** of the three, map it to the code for a new or established patient, then compare with the code supported by total time and keep the higher one. It is a **teaching aid** for practice — it cannot read a real note, and real levelling follows the CPT code book, payer policy and your organisation's audit rules.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "e16", type: "glossary", level: "Basic", tags: ["glossary"],
      title: "E/M words",
      terms: [
        { term: "E/M", meaning: "Evaluation and management: visit codes for a practitioner's cognitive work." },
        { term: "MDM", meaning: "Medical decision making: problems, data and risk." },
        { term: "QHP", meaning: "Other qualified health care professional (for example an NP or PA)." },
        { term: "NPP", meaning: "Non-physician practitioner (Medicare's term)." },
        { term: "O/O", meaning: "Office/outpatient (CMS's shorthand in the PFS rules)." },
        { term: "Total time", meaning: "The practitioner's time on the date of the encounter, face-to-face and not." },
        { term: "Add-on code", meaning: "A code reported only with a primary code (for example a prolonged service)." },
        { term: "RVU", meaning: "Relative value unit: the PFS's measure of a service's resources." },
      ],
      sources: [], verification: REVIEWED,
    },
  ],
};
