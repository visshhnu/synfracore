// Home Health — "OASIS item by item" (10 cards, each with a common mistake
// and fix). Converted from docs/source-material/prep-workbooks/home-health/
// build/content_hh2.py (OITEMS), 2026-12-19; this file is now the source.
// OASIS item numbers, response codes and look-back periods are from the
// source workbook (OASIS-E2 item set); the CMS documents could not be read on
// 2026-12-19, so those cards are needs-verification. Codes are checked
// against the FY 2027 code files by check:prep. Changes from the source:
// - oi07: Z79 for a drug "only when documented and relevant" kept; Z79.891
//   wording is the FY 2027 title (long-term opiate analgesic).
// - oi10: B1300 → Z55.6 only when the record documents the problem (one SDOH
//   rule with EMR v3).
import type { PrepSection } from "../types";
import { CHECKED, CMS_OASIS, CMS_HH_PPS, needsCms } from "./sources";

const OASIS_ITEMS = (what: string) => needsCms(`${what} Item numbers and responses are from the source workbook (OASIS-E2 item set).`);
const V = { lastChecked: CHECKED };

export const oasisItems: PrepSection = {
  slug: "oasis-items",
  title: "OASIS item by item",
  intro: "What each item means, how it links to the codes and the POC, and the common mistake reviewers find, with the fix.",
  items: [
    {
      id: "oi01", type: "note", level: "Basic", tags: ["oasis", "items"],
      title: "How to read any OASIS item",
      body: [{
        md: [
          "- **Item number** = section letter + number (M1021, GG0130, N0415). The letter tells you the topic.",
          "- **Time point**: each item is collected only at certain time points (SOC, ROC, follow-up, transfer, discharge). The item set marks which.",
          "- **Look-back period**: e.g. ADL items describe ability on the day of assessment; M1033 looks at history; N0415 is current medications.",
          "- **Who answers**: the assessing clinician (RN/PT/OT/SLP). The coder reads, compares and reports, and never changes clinician answers.",
          "- **Two directions to remember:** in **M1800–M1860, a lower number = more independent** (0 = independent). In **GG, a higher number = more independent** (06 = independent). Mixing these up is the most common review mistake.",
        ].join("\n"),
      }],
      mistake: { mistake: "Reading GG 01 as \"good\".", fix: "In GG, 01 means dependent (the helper does all of the activity)." },
      sources: [CMS_OASIS], volatile: V,
      verification: OASIS_ITEMS("Scoring directions of GG and M1800–M1860."),
    },
    {
      id: "oi02", type: "note", level: "Basic", tags: ["oasis", "items", "diagnoses"],
      title: "Section M – diagnosis items (M1021, M1023, M1028)",
      body: [
        {
          md: [
            "- **M1021** primary diagnosis: the condition chiefly responsible for home health services (focus of care).",
            "- **M1023** other diagnoses: up to five more in OASIS, in order of how much they affect care.",
            "- **M1028** active diagnoses: 1 PVD or PAD, 2 diabetes mellitus, 3 none of the above.",
          ].join("\n"),
        },
        { md: "**Link to coding:** M1021/M1023 must match the codes and POC locators 11 and 13. M1028 must match the coded diagnoses." },
      ],
      mistake: { mistake: "M1028 \"diabetes\" ticked but no diabetes code (or the reverse).", fix: "Report it to the clinician; code only what the provider documents (E11.- + Z79.4 / Z79.84 if the patient takes those medicines)." },
      sources: [CMS_OASIS], volatile: V,
      verification: OASIS_ITEMS("M1021/M1023/M1028 definitions."),
    },
    {
      id: "oi03", type: "note", level: "Intermediate", tags: ["oasis", "items", "adl", "pdgm"],
      title: "Section M – ADL items used by PDGM (M1800–M1860)",
      body: [
        {
          md: [
            "- M1800 grooming, M1810 dress upper body, M1820 dress lower body, M1830 bathing, M1840 toilet transferring, M1850 transferring, M1860 ambulation/locomotion.",
            "- Scored on the **ability** to do the task safely: not willingness, and not what the patient actually did that day.",
            "- With M1033, these give the **PDGM functional impairment level** (low / medium / high).",
          ].join("\n"),
        },
        { md: "**Link to coding:** a high-impairment answer should be supported by a diagnosis that explains it (stroke, fracture, weakness with a documented cause)." },
      ],
      mistake: { mistake: "M1860 = 0 (independent, no device) while the PT note says \"walker with contact guard\".", fix: "Send a finding to the assessing clinician. This item affects payment, and only the clinician may correct it." },
      sources: [CMS_OASIS, CMS_HH_PPS], volatile: V,
      verification: OASIS_ITEMS("The ADL item list and its use in the PDGM functional level."),
    },
    {
      id: "oi04", type: "note", level: "Intermediate", tags: ["oasis", "items", "pdgm"],
      title: "M1033 Risk for hospitalization",
      body: [
        { md: "Mark all that apply: 1 history of falls, 2 unintentional weight loss, 3 multiple hospitalizations, 4 multiple emergency visits, 5 decline in mental, emotional or behavioral status, 6 difficulty following medical instructions, 7 taking five or more medications, 8 currently reports exhaustion, 9 other risk, 10 none of the above." },
        { md: "In PDGM, M1033 adds points when **four or more** of the counted responses are marked (responses 8, 9 and 10 are not counted). The exact points change every year in the CMS rule." },
        { md: "**Link to coding:** box 1 checked → look for the falls in the record: Z91.81 history of falling only when the record documents them, never from the OASIS box alone (r15); box 7 should match the medication list." },
      ],
      mistake: { mistake: "Box 7 (five or more medications) not marked while the medication list has 9 drugs.", fix: "Report it to the clinician." },
      sources: [CMS_OASIS, CMS_HH_PPS], volatile: V,
      verification: OASIS_ITEMS("M1033 responses and the PDGM \"four or more counted responses\" rule."),
    },
    {
      id: "oi05", type: "note", level: "Intermediate", tags: ["oasis", "items", "wounds"],
      title: "Section M – skin and wound items",
      body: [
        {
          md: [
            "- M1311: number of pressure ulcers/injuries at each stage; M1324: stage of the most problematic one.",
            "- M1330–M1334: stasis ulcers; M1340/M1342: surgical wounds.",
          ].join("\n"),
        },
        { md: "**Link to coding:** pressure ulcers → L89.- by site and stage, matching M1311; stasis ulcer → the venous code + L97.-; surgical wound → aftercare or complication codes, as documented." },
      ],
      mistake: { mistake: "M1311 shows one stage 2 ulcer, but the wound note and the code say stage 3.", fix: "Report the mismatch; code the stage the wound documentation supports, and have the clinician correct the OASIS." },
      sources: [CMS_OASIS], volatile: V,
      verification: OASIS_ITEMS("Skin and wound item numbers."),
    },
    {
      id: "oi06", type: "note", level: "Intermediate", tags: ["oasis", "items", "gg"],
      title: "Section GG – functional abilities (GG0130, GG0170)",
      body: [
        { md: "**Scale:** 06 independent · 05 setup or clean-up only · 04 supervision, cueing or touching · 03 helper does less than half · 02 helper does more than half · 01 dependent (the helper does all, or two helpers are needed). Not attempted: 07 refused · 09 not applicable (not done before this illness) · 10 environment limits · 88 medical or safety concern." },
        { md: "**GG0130 self-care:** eating, oral hygiene, toileting hygiene, shower/bathe, upper body dressing, lower body dressing, footwear. **GG0170 mobility:** rolling, sit to lying, lying to sitting, sit to stand, bed/chair transfer, toilet transfer, car transfer, walking 10/50/150 feet, uneven surfaces, 1/4/12 steps, picking up an object, wheelchair." },
        { md: "GG items are **quality** items (not in the PDGM functional score), but reviewers check that GG and the M items tell the same story." },
      ],
      mistake: { mistake: "GG0170 walk 50 feet = 06 (independent) while M1860 = 3 (needs a device and help).", fix: "Report the conflict; one of them is wrong." },
      sources: [CMS_OASIS], volatile: V,
      verification: OASIS_ITEMS("GG scale and activities."),
    },
    {
      id: "oi07", type: "note", level: "Basic", tags: ["oasis", "items", "medications"],
      title: "Section N – N0415 high-risk drug classes",
      body: [
        { md: "Two columns: **1 is taking** and **2 indication noted**. Classes: A antipsychotic, E anticoagulant, F antibiotic, H opioid, I antiplatelet, J hypoglycemic (including insulin), Z none of the above." },
        { md: "**Link to coding:** anticoagulant → Z79.01; antiplatelet → Z79.02; insulin → Z79.4; oral hypoglycemic → Z79.84; long-term antibiotic → Z79.2; opioid → Z79.891, only when documented and relevant. Each drug should have a diagnosis that explains it (the indication)." },
      ],
      mistake: { mistake: "N0415 shows an anticoagulant \"is taking\", but no condition explains it (e.g. atrial fibrillation not coded) and no Z79.01.", fix: "Check the referral for the indication; code it if documented, otherwise query." },
      sources: [CMS_OASIS], volatile: V,
      verification: OASIS_ITEMS("N0415 columns and drug-class letters."),
    },
    {
      id: "oi08", type: "note", level: "Basic", tags: ["oasis", "items", "special-treatments"],
      title: "Section O – O0110 special treatments",
      body: [
        { md: "Cancer treatments (chemotherapy IV/oral/other, radiation); respiratory (oxygen, suctioning, tracheostomy care, invasive ventilator, non-invasive BiPAP/CPAP); other (IV medications, vasoactive drugs, antibiotics, anticoagulation, transfusions, dialysis, IV access); none of the above." },
        { md: "**Link to coding and the POC:** oxygen → Z99.81 + oxygen equipment in locator 14; dialysis → Z99.2 with N18.6; tracheostomy → Z93.0; IV antibiotics → the infection code, with the orders in locator 21." },
      ],
      mistake: { mistake: "O0110 oxygen ticked, but no Z99.81 and no oxygen on the POC.", fix: "Add Z99.81 if documented; report the POC gap." },
      sources: [CMS_OASIS], volatile: V,
      verification: OASIS_ITEMS("O0110 treatment groups."),
    },
    {
      id: "oi09", type: "note", level: "Basic", tags: ["oasis", "items", "nutrition"],
      title: "Section K – K0520 nutritional approaches",
      body: [
        { md: "A parenteral/IV feeding, B feeding tube, C mechanically altered diet, D therapeutic diet, Z none of the above. Collected on admission at SOC/ROC, and for the last 7 days and at discharge." },
        { md: "**Link to coding and the POC:** feeding tube → gastrostomy status Z93.1 (or the device documented) and the dysphagia codes; mechanically altered diet → dysphagia (e.g. R13.1-, or I69.391 after a stroke); therapeutic diet → POC locator 16 must name it (diabetic, renal, low sodium)." },
      ],
      mistake: { mistake: "K0520 \"mechanically altered\", but POC locator 16 says \"regular diet\".", fix: "Report it so the clinician corrects one of them." },
      sources: [CMS_OASIS], volatile: V,
      verification: OASIS_ITEMS("K0520 responses and collection periods."),
    },
    {
      id: "oi10", type: "note", level: "Intermediate", tags: ["oasis", "items", "cognition", "mood"],
      title: "Sections B, C, D, J – quick links to coding",
      body: [{
        md: [
          "- **B**: hearing, vision, and B1300 health literacy (a screen; Z55.6 when the record documents the problem).",
          "- **C**: BIMS (C0200–C0500) and C1310 delirium. Cognition must agree with dementia/cognitive diagnoses, but **never code dementia from a BIMS score**: it needs a provider diagnosis.",
          "- **D**: PHQ (D0150/D0160) and D0700 social isolation. A high PHQ score is not a depression diagnosis; query, or leave it to the provider.",
          "- **J**: pain (J0510–J0530), falls (J1800/J1900; J1800 is collected at transfer and discharge, not at SOC (needs verification — recheck against the OASIS-E2 Guidance Manual)). History of falling → Z91.81 only when the record documents the falls, never from an OASIS answer alone.",
        ].join("\n"),
      }],
      mistake: { mistake: "Coding F32.A depression because the PHQ-9 is high.", fix: "Only code depression documented by a doctor or allowed practitioner." },
      sources: [CMS_OASIS], volatile: V,
      verification: OASIS_ITEMS("Section B/C/D/J item numbers."),
    },
  ],
};
