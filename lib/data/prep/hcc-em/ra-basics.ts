// PREP17 — "Risk adjustment basics" (16 items): CMS-HCC for Medicare
// Advantage, and how HHS-HCC (ACA markets) differs.
import type { PrepSection } from "../types";
import { cmsPending, REVIEWED, sourceChecked, HCC_CHECKED, raChecked } from "./common";
import { CFR_422_310, CMS_HHS_RA, CMS_RA, READ_ON, RA_2024, RATE_ANNOUNCEMENT, CMS_MAPPING_2027 } from "./sources";

const PENDING = { lastChecked: READ_ON };

export const raBasics: PrepSection = {
  slug: "ra-basics",
  title: "Risk adjustment basics",
  intro: "What risk adjustment pays for, how a risk score is built, where diagnoses may come from, and how the ACA's HHS-HCC model differs from CMS-HCC.",
  items: [
    {
      id: "r01", type: "qa", level: "Basic", tags: ["basics"],
      title: "What is risk adjustment for?",
      answer: "Medicare pays a **Medicare Advantage** plan a monthly amount per member. Without adjustment, a plan that enrols healthier people would be overpaid and one that enrols sicker people underpaid. Risk adjustment scales the payment by each member's **expected cost**, predicted from age, sex, other demographic factors and documented diagnoses. Coding's job: make the diagnoses on file **complete and accurate** — not higher.",
      sources: [CMS_RA], verification: REVIEWED,
    },
    {
      id: "r02", type: "qa", level: "Basic", tags: ["raf"],
      title: "What goes into a RAF score?",
      answer: "A member's **risk adjustment factor** adds: demographic factors (age/sex band, Medicaid status, original reason for entitlement, community or institutional status) + the relative factor of each payment HCC the member has + any **interaction** terms (certain disease pairs, or the count of payment HCCs). CMS then applies a **normalisation** factor and a **coding pattern (intensity) adjustment** before payment. For 2027 the Rate Announcement sets the 2024 CMS-HCC normalisation factor at **1.079** and the MA coding pattern difference adjustment at the statutory minimum of **5.90 percent**.",
      sources: [RA_2024, RATE_ANNOUNCEMENT], volatile: PENDING,
      verification: sourceChecked(`Score components read in the 2024 CMS-HCC model tables (CY 2024 Rate Announcement); the 2027 normalisation factor and the 5.90 percent adjustment quoted from the CY 2027 Rate Announcement. Read ${READ_ON}.`),
    },
    {
      id: "r03", type: "qa", level: "Intermediate", tags: ["hierarchy"],
      title: "What does \"hierarchical\" do?",
      answer: "Related categories are ranked. If a member has codes in two ranked categories of the same family, **only the most severe one counts**. Example in V28's diabetes family: a member with E11.22 (HCC 37) and E11.9 (HCC 38) in the same year keeps HCC 37 only. Coding the less specific code as well changes nothing — and may look like padding.",
      sources: [CMS_MAPPING_2027, RA_2024], verification: HCC_CHECKED,
    },
    {
      id: "r04", type: "qa", level: "Intermediate", tags: ["interactions"],
      title: "Interaction terms",
      answer: "Some pairs of conditions cost more together than the sum of their parts, so the model adds an **interaction** weight when both are present (for example diabetes with heart failure). The model also has payment-HCC **count** variables. This is why one missing, well-supported diagnosis can move a score more than its own weight suggests.",
      sources: [RA_2024], volatile: PENDING,
      verification: sourceChecked(`The 2024 CMS-HCC model table (CY 2024 Rate Announcement) lists disease interactions (DIABETES_HF, diabetes with heart failure) and payment HCC count variables (D1 to D10P); the CY 2027 Rate Announcement continues that model. Read ${READ_ON}.`),
    },
    {
      id: "r05", type: "qa", level: "Intermediate", tags: ["models"],
      title: "Prospective vs concurrent models",
      answer: "**Prospective** (CMS-HCC, Medicare Advantage): this year's diagnoses predict **next** year's cost. **Concurrent** (HHS-HCC, ACA individual and small-group markets): this year's diagnoses explain **this** year's cost. Practical effect: in the ACA model, diagnoses for acute conditions in the same year matter more; in CMS-HCC, chronic conditions documented each year matter most.",
      sources: [CMS_RA, CMS_HHS_RA], volatile: PENDING,
      verification: cmsPending("Model timing as CMS and CCIIO describe it; pages not re-read."),
    },
    {
      id: "r06", type: "note", level: "Advanced", tags: ["hhs-hcc"],
      title: "How HHS-HCC differs from CMS-HCC",
      body: [
        { table: { columns: ["Feature", "CMS-HCC", "HHS-HCC"], rows: [
          ["Market", "Medicare Advantage", "ACA-compliant individual and small-group plans"],
          ["Timing", "Prospective: last year's diagnoses, this year's payment", "Concurrent: this year's diagnoses, this year's results"],
          ["Members", "Mostly 65+, plus disabled and ESRD segments", "Separate adult, child and infant models"],
          ["Inputs", "Demographics + diagnoses", "Demographics + diagnoses + some prescription drug classes (RXCs), metal level"],
          ["Money", "Sets the government's payment to each plan", "Transfers money between insurers in a state market"],
        ] } },
        { md: "Their categories and numbers differ: never mix the two lists." },
      ],
      sources: [CMS_HHS_RA], volatile: PENDING,
      verification: cmsPending("HHS-HCC features as CCIIO describes them; the 2027 HHS-HCC model (Notice of Benefit and Payment Parameters for 2027) was not read here."),
    },
    {
      id: "r07", type: "qa", level: "Intermediate", tags: ["sources"],
      title: "Which records can a diagnosis come from?",
      answer: "For Medicare Advantage risk adjustment, a diagnosis must come from a **face-to-face** encounter (in person, or telehealth that meets CMS rules) with an **acceptable provider type**, in a hospital inpatient, hospital outpatient or physician setting. Not acceptable on their own: diagnostic radiology reports, lab results, a problem list, a superbill, or a note from a provider type CMS does not accept. Telephone-only visits have been a common audit finding.",
      sources: [CMS_RA], volatile: PENDING,
      verification: cmsPending("Acceptable source rules are in CMS risk adjustment guidance (participant guide, not in 42 CFR 422.310 text); not re-read here."),
    },
    {
      id: "r08", type: "qa", level: "Intermediate", tags: ["data"],
      title: "How do diagnoses get to CMS?",
      answer: "Plans submit **encounter data** (the Encounter Data System, EDS: claim-like records of each service) and, historically, **RAPS** files (diagnosis-only). Chart review findings go in as chart review records — **linked** to an encounter or **unlinked** (not tied to one). 42 CFR 422.310 requires risk adjustment data to account for each item and service and lets plans require complete and accurate submissions from providers. For PY2027, CMS calculates non-PACE scores \"using only risk adjustment-eligible diagnoses from encounter data and FFS claims\" (RAPS is used only in PACE's blend), and diagnoses from unlinked chart review records are excluded — see a06.",
      sources: [CFR_422_310, RATE_ANNOUNCEMENT], volatile: PENDING,
      verification: raChecked("key changes: sources of diagnoses; 42 CFR 422.310 read in the 2024 CFR edition"),
    },
    {
      id: "r09", type: "qa", level: "Basic", tags: ["roles"],
      title: "Who does what?",
      answer: "**Provider:** examines, decides and documents each condition. **Coder:** reads the record and assigns only codes it supports, flags gaps, sends compliant queries. **CDI specialist:** improves documentation going forward. **Plan:** submits the data and audits it. **CMS:** pays and audits (RADV). A coder never adds a diagnosis the provider did not document.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "r10", type: "qa", level: "Basic", tags: ["reviews"],
      title: "Prospective, concurrent and retrospective reviews",
      answer: "- **Prospective:** before the visit — list suspected or due-for-assessment conditions so the provider can **evaluate** them (not a script of diagnoses to write).\n- **Concurrent:** during or just after the visit, before the claim — fix documentation gaps while care is fresh.\n- **Retrospective:** after the year — read submitted charts, add supported diagnoses that were missed **and delete unsupported ones**.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "r11", type: "qa", level: "Intermediate", tags: ["compliance", "chart review"],
      title: "Two-way chart review",
      answer: "A compliant retrospective review looks for errors **in both directions**: diagnoses the record supports that were never submitted (adds) and diagnoses that were submitted but the record does not support (deletes). A review that only ever adds is the pattern regulators and the DOJ have called out. In our team we report adds and deletes side by side in every batch.",
      sources: [CFR_422_310], verification: sourceChecked(`42 CFR 422.310 (2024 CFR edition) read on ${READ_ON} for the duty to submit complete and accurate data; the two-way practice is our team's.`),
    },
    {
      id: "r12", type: "qa", level: "Advanced", tags: ["adjustments"],
      title: "Normalisation and the coding intensity adjustment",
      answer: "**Normalisation** rescales scores so the average stays at the model's baseline as coding and costs drift. The **coding pattern adjustment** reduces all MA scores by a set percentage because MA plans code more intensively than fee-for-service Medicare. Both are announced each year in the Rate Announcement. **CY 2027:** normalisation factor 1.079 for the 2024 CMS-HCC model (1.202 for the 2017 model in PACE's blend), and \"the statutory minimum MA coding pattern difference adjustment of 5.90 percent\". Never quote a figure from memory.",
      sources: [RATE_ANNOUNCEMENT], volatile: PENDING,
      verification: raChecked("key changes: normalisation factors and MA coding pattern difference adjustment"),
    },
    {
      id: "r13", type: "qa", level: "Advanced", tags: ["models"],
      title: "Other CMS-HCC models",
      answer: "Besides the community model there are separate model segments for **new enrollees** (no full year of diagnoses, so demographics only), **institutional** members, **ESRD** members (dialysis, transplant, functioning graft) and **PACE** organisations. For 2027: non-PACE plans use the 2024 CMS-HCC model and the 2023 ESRD models; PACE uses 50/50 blends with the 2017 CMS-HCC and 2019 ESRD models (CY 2027 Rate Announcement) — see [V28 and PY2027](/prep/hcc-em/v28-py2027).",
      sources: [RA_2024, RATE_ANNOUNCEMENT], volatile: PENDING,
      verification: sourceChecked(`Segments read in the 2024 CMS-HCC model tables (community, institutional and new-enrollee factors; CY 2024 Rate Announcement); 2027 versions quoted from the CY 2027 Rate Announcement. Read ${READ_ON}.`),
    },
    {
      id: "r14", type: "note", level: "Intermediate", tags: ["raf", "example"],
      title: "RAF arithmetic, with made-up weights",
      body: [
        { md: "**Illustrative numbers only — not CMS weights.** The point is the arithmetic, not the values." },
        { table: { columns: ["Part", "Example value"], rows: [
          ["Demographic factor (female, 75–79, community, non-dual)", "0.400"],
          ["Diabetes with chronic complications", "0.170"],
          ["CKD stage 3, except 3b", "0.130"],
          ["Heart failure", "0.360"],
          ["Interaction: diabetes × heart failure", "0.110"],
          ["**Sum (raw score)**", "**1.170**"],
        ] } },
        { md: "Then CMS divides by the normalisation factor and applies the coding pattern adjustment. If E11.9 were also coded, nothing changes: the hierarchy keeps only the higher diabetes category." },
      ],
      sources: [], verification: REVIEWED,
    },
    {
      id: "r15", type: "qa", level: "Intermediate", tags: ["awv", "compliance"],
      title: "The annual wellness visit and HCC \"capture\"",
      answer: "An annual visit is a good time for the provider to **assess each chronic condition** and document its status and plan. Compliant: a pre-visit list of conditions due for assessment, with the evidence (last note, last lab). Not compliant: a checklist that asks the provider to tick diagnoses, or templates that pre-fill \"stable\" for conditions not examined. The diagnosis must reflect what was actually evaluated.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "r16", type: "glossary", level: "Basic", tags: ["glossary"],
      title: "Risk adjustment words",
      terms: [
        { term: "RAF", meaning: "Risk adjustment factor: the member's risk score." },
        { term: "HCC", meaning: "Hierarchical Condition Category: a group of diagnosis codes with similar expected cost." },
        { term: "MAO", meaning: "Medicare Advantage Organization: the plan." },
        { term: "EDS / RAPS", meaning: "Encounter Data System / Risk Adjustment Processing System: the two ways diagnoses reach CMS." },
        { term: "RADV", meaning: "Risk Adjustment Data Validation: CMS's audit of submitted diagnoses against medical records." },
        { term: "MEAT", meaning: "Monitor, Evaluate, Assess/Address, Treat: evidence that a documented condition was managed at the visit." },
        { term: "TAMPER", meaning: "Treatment, Assessment, Monitor/Medicate, Plan, Evaluate, Referral: another evidence mnemonic." },
        { term: "DOS", meaning: "Date of service." },
        { term: "Data collection year / payment year", meaning: "Diagnoses from one year set scores for the next (CMS-HCC)." },
        { term: "Recapture", meaning: "A chronic condition assessed and documented again in a new year." },
        { term: "Suspect", meaning: "A condition the data hints at (a drug, a lab) that the provider has not yet evaluated." },
      ],
      sources: [], verification: REVIEWED,
    },
  ],
};
