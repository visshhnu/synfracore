// PREP17 — "E/M in practice" (16 items), including the CY 2027 Medicare
// changes. G2211/B1/B2, modifier 25 and prolonged services (99417 vs G2212)
// come only from the CY 2027 PFS final rule text (91 FR 70992) and, for
// 99417, the AMA's public 2023 guideline PDF. HCPCS descriptors are CMS text
// (public); CPT descriptors are never copied.
import type { PrepSection } from "../types";
import { cmsPending, REVIEWED, sourceChecked, TEAM } from "./common";
import { units99417, unitsG2212 } from "./em";
import { AMA_EM_2023, HCPCS, PFS_2027, READ_ON, PFS_2021, PFS_2020_PROPOSED, CMS_EM_FACT_SHEET, PALMETTO_PROLONGED } from "./sources";

const RULE = (part: string) => sourceChecked(`Read against the CY 2027 PFS final rule (91 FR 70992, FR doc 2026-22743, published 2026-11-09), ${part}, on ${READ_ON} (Federal Register full text).`);
const V = { lastChecked: READ_ON };

export const emPractice: PrepSection = {
  slug: "em-practice",
  title: "E/M in practice",
  intro: "Same-day services, modifiers, prolonged time and the 2027 Medicare changes — including **G2211 replaced by modifier B1**. Medicare facts are from the CY 2027 PFS final rule; other payers may differ.",
  items: [
    {
      id: "x01", type: "qa", level: "Intermediate", tags: ["2027", "g2211", "b1"],
      title: "2027: G2211 becomes modifier B1",
      answer: "For dates of service from **1 January 2027**, Medicare replaces the add-on code **G2211** (visit complexity for ongoing, longitudinal care) with **modifier B1** on the E/M visit itself. CMS's reason: a flat add-on raised low-level visits by a larger share than high-level ones, so B1 is paid as **16 percent of the total RVUs** of the E/M service on the claim — proportional across visit levels. The rule: \"We are finalizing that MOD1 is now modifier B1, and MOD2 is now modifier B2.\"",
      sources: [PFS_2027], volatile: V, verification: RULE("the G2211/MOD1 section (finalised as modifier B1)"),
    },
    {
      id: "x02", type: "qa", level: "Intermediate", tags: ["2027", "b1"],
      title: "When B1 applies",
      answer: "The same complexity idea as G2211: the practitioner is the **continuing focal point** for all the patient's care, or gives ongoing care for a **single serious or complex condition**. Only with **office/outpatient** or **home or residence** E/M visits — the rule says B1 and B2 \"may not be performed in conjunction with E/M visits in other settings, such as SNF, RHC, FQHC, CAH, or other places of service.\" The note should show the longitudinal relationship, not just a diagnosis.",
      sources: [PFS_2027], volatile: V, verification: RULE("the B1 descriptor and the settings limit"),
    },
    {
      id: "x03", type: "qa", level: "Advanced", tags: ["2027", "b2", "aco"],
      title: "Modifier B2 (ACOs)",
      answer: "Modifier **B2** is the ACO version: for these complexity services **furnished in an ACO**, it pays **32 percent** of the total RVUs of the E/M service on the claim (the rule finalised \"MOD2\" as B2). Check the practitioner's ACO participation and the CMS claims instructions before using it; same settings limit as B1.",
      sources: [PFS_2027], volatile: V, verification: RULE("the MOD2/B2 section"),
    },
    {
      id: "x04", type: "qa", level: "Advanced", tags: ["2027", "modifier 25", "b1"],
      title: "B1 and modifier 25 on the same visit",
      answer: "The rule restates the existing G2211 limit: it is not payable when the office or home E/M visit is reported with **modifier 25**, **except** when the same-day service is an annual wellness visit, a vaccine administration or another Medicare Part B preventive service (including the Initial Preventive Physical Examination) — and says \"We are not revising this policy in this final rule.\" How CMS's claims edits apply that limit to **B1** should be confirmed in the CMS claims instructions for 2027.",
      sources: [PFS_2027], volatile: V,
      verification: { status: "needs-verification", method: `The G2211 modifier-25 policy is quoted from the CY 2027 PFS final rule (read ${READ_ON}); its application to modifier B1 in claims processing was not found in the rule text — recheck the CMS 2027 claims instructions.`, checkedOn: READ_ON },
    },
    {
      id: "x05", type: "qa", level: "Basic", tags: ["modifier 25"],
      title: "What modifier 25 means (in our words)",
      answer: "Modifier 25 says: on the same day as a procedure or other service, the practitioner **also** did a **significant, separately identifiable** E/M service, beyond the usual pre- and post-work of that procedure. The note must show the separate problem and its evaluation. A planned minor procedure with only its routine check is not a separate E/M. Exact wording: see the CPT code book.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "x06", type: "qa", level: "Advanced", tags: ["2027", "0-day global", "payment"],
      title: "2027: same-day office visit with a 0-day global procedure",
      answer: "From 2027 Medicare cuts payment by **20 percent** for all services **except the highest-valued one** when an office/outpatient E/M visit (99202–99205, 99211–99215) is done on the **same day by the same practitioner** (or one of the same specialty in the same group) as a procedure with a **0-day global period**. CMS had proposed 50 percent. CMS stresses that the policy applies only when the office visit is on the same day as a 0-day global procedure. Coding rules for modifier 25 do not change; the payment does.",
      sources: [PFS_2027], volatile: V, verification: RULE("the same-day E/M and 0-day global payment section"),
    },
    {
      id: "x07", type: "qa", level: "Intermediate", tags: ["prolonged", "99417"],
      title: "Prolonged time: CPT 99417",
      answer: "99417 is a CPT add-on for each **full 15 minutes** of total time **beyond** the time of the highest-level office visit, used only when the visit was levelled **by time**. Its first unit starts at **75 minutes** for a new patient (99205's 60 + 15) and **55 minutes** for an established patient (99215's 40 + 15). Less than a full 15 minutes adds nothing. Example: an established visit of " + 70 + " minutes → " + units99417("established", 70) + " units of 99417.",
      sources: [AMA_EM_2023], verification: sourceChecked(`Start points summarised from the AMA 2023 E/M guideline PDF (prolonged services), read on ${READ_ON}; the unit example is computed by em.ts.`),
    },
    {
      id: "x08", type: "qa", level: "Advanced", tags: ["prolonged", "g2212", "medicare"],
      title: "Medicare uses G2212 instead of 99417",
      answer: "Medicare does not pay 99417; it uses HCPCS **G2212**. The CY 2027 rule quotes its descriptor: prolonged office/outpatient E/M service(s) \"beyond the maximum required time of the primary procedure which has been selected using total time on the date of the primary service; each additional 15 minutes\", listed with 99205, 99215 or 99483, not on the same date as 99358, 99359, 99415 or 99416, and not for under 15 minutes. Medicare counts from the **top** of the level-5 time range (99215: 40–54 minutes; 99205: 60–74), not its minimum, so: **99215 + G2212 from 69 minutes**, **99205 + G2212 from 89 minutes**, and one more unit for each further full 15 minutes. Examples: established, " + 69 + " minutes → " + unitsG2212("established", 69) + " unit; " + 84 + " minutes → " + unitsG2212("established", 84) + " units. New, " + 88 + " minutes → " + unitsG2212("new", 88) + "; " + 89 + " minutes → " + unitsG2212("new", 89) + " unit. Only when the visit was levelled **by time**.",
      sources: [PFS_2027, PFS_2021, PFS_2020_PROPOSED, CMS_EM_FACT_SHEET, PALMETTO_PROLONGED], volatile: V,
      verification: sourceChecked(`Descriptor quoted from the CY 2027 PFS final rule. Thresholds derived from Federal Register text read on ${READ_ON}: the CY 2021 final rule (FR doc 2020-26815) counts from "the maximum time for the level 5 office/outpatient E/M visit ... exceeded by at least 15 minutes" and gives 99215 as "40-54 minutes"; the CY 2020 proposed rule (FR doc 2019-16041) gives 99205 as "60-74". They match the owner's figures from the CMS fact sheet and Palmetto GBA, which could not be fetched here. Units computed by em.ts.`),
    },
    {
      id: "x09", type: "qa", level: "Intermediate", tags: ["prolonged"],
      title: "Prolonged services that do not mix",
      answer: "Prolonged time **on the date** of the visit is 99417 (CPT) or G2212 (Medicare). Prolonged time on a **different date** without the patient is 99358/99359 — and the code instructions say not to report those on the same date as the time-based office visits. Prolonged **clinical staff** time is 99415/99416. Check the add-on's own instructions every time.",
      sources: [AMA_EM_2023, PFS_2027], verification: sourceChecked(`Code relationships read in the AMA 2023 E/M guideline PDF and the G2212 descriptor quoted in the CY 2027 PFS final rule, on ${READ_ON}.`),
    },
    {
      id: "x10", type: "qa", level: "Intermediate", tags: ["preventive", "modifier 25"],
      title: "Preventive visit plus a problem visit",
      answer: "If, during a preventive visit, the practitioner also manages a problem that needs significant extra work (for example uncontrolled diabetes with a medication change), code the preventive service **and** the problem-oriented E/M with modifier 25, levelled on the **problem work only**. Minor problems handled within the preventive visit are part of it. For Medicare, the AWV and the IPPE are separate HCPCS services with their own rules.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "x11", type: "qa", level: "Advanced", tags: ["telehealth"],
      title: "Telehealth E/M in 2027",
      answer: "Which telehealth services Medicare pays, the place-of-service and modifier rules, and any audio-only allowances have changed year to year. Read the CY 2027 PFS final rule's telehealth section and CMS's telehealth list for the date of service before coding — do not reuse last year's rule.",
      sources: [PFS_2027], volatile: V,
      verification: cmsPending("The 2027 telehealth rules were not extracted from the PFS final rule here; recheck the rule's telehealth section and CMS's list."),
    },
    {
      id: "x12", type: "qa", level: "Intermediate", tags: ["modifier 25", "audit"],
      title: "Auditing a modifier 25 claim",
      answer: "Ask three questions: 1) Is there a **separate problem** (or a problem beyond the procedure's usual evaluation)? 2) Is it **documented separately** — its own history, exam or assessment and plan? 3) Would the E/M stand on its own if the procedure were removed? If not, the E/M is bundled into the procedure. In 2027, also note the Medicare 0-day global payment change (x06).",
      sources: [], verification: TEAM,
    },
    {
      id: "x13", type: "qa", level: "Intermediate", tags: ["audit findings"],
      title: "Common E/M audit findings",
      answer: "- Level by template \"complexity\" score rather than the note's content.\n- Time-based level with **no total time** documented.\n- Problems listed but **not addressed**.\n- Results counted twice (ordered at one visit, reviewed at the next).\n- \"Prescription drug management\" claimed for an over-the-counter suggestion.\n- New patient code for a patient seen by the same specialty in the group within three years.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "x14", type: "note", level: "Intermediate", tags: ["audit", "worksheet"],
      title: "An E/M audit worksheet",
      body: [
        { table: { columns: ["Step", "Check", "Write down"], rows: [
          ["1", "New or established (3-year, same specialty, same group)", "Patient type"],
          ["2", "Problems addressed, each with status", "Problems level"],
          ["3", "Unique tests/documents, historian, interpretation, discussion", "Data level"],
          ["4", "Management options and their risk", "Risk level"],
          ["5", "2 of 3", "MDM level → code"],
          ["6", "Total time documented? Activities that count?", "Time → code"],
          ["7", "Higher of 5 and 6; add-ons (99417/G2212, B1) only if their rules are met", "Final code + reason"],
        ] } },
      ],
      sources: [AMA_EM_2023], verification: TEAM,
    },
    {
      id: "x15", type: "qa", level: "Basic", tags: ["hcpcs"],
      title: "HCPCS Level II and its quarterly file",
      answer: "HCPCS Level II codes (a letter plus four digits, such as G2212) are maintained by CMS and updated **quarterly** (the January file carries most annual changes). In an audit, cite the **quarter** of the HCPCS file you used. We have not confirmed the January 2027 file here: cms.gov blocks automated downloads, so check it yourself for B1, B2 and G2211's status.",
      sources: [HCPCS], volatile: V,
      verification: cmsPending("The HCPCS quarterly update file (January 2027) was not read here."),
    },
    {
      id: "x16", type: "qa", level: "Intermediate", tags: ["interview", "2027"],
      title: "\"What's new in E/M for 2027?\"",
      answer: "\"For Medicare, two things. First, G2211 is gone: the complexity add-on is now modifier B1 on the office or home visit, paid at 16 percent of that visit's RVUs, with B2 at 32 percent for ACO care — so our edit now checks the modifier, the setting and the longitudinal relationship in the note. Second, when an office visit and a 0-day global procedure are done the same day by the same practitioner, Medicare pays 20 percent less for the lower-valued services. The coding rules for modifier 25 have not changed, so we still audit separate identifiability the same way.\"",
      sources: [PFS_2027], volatile: V, verification: RULE("the B1/B2 and 0-day global sections"),
    },
  ],
};
