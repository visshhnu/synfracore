// PREP17 — "Coding tests" (4 items): what employers' tests look like and
// how to take them. The practice items point at the workbook's own charts.
import type { PrepSection } from "../types";
import { REVIEWED, TEAM } from "./common";

export const codingTests: PrepSection = {
  slug: "coding-tests",
  title: "Coding tests",
  intro: "Many employers give a coding test before the interview. What to expect and how to practise with this workbook.",
  items: [
    {
      id: "ct01", type: "qa", level: "Basic", tags: ["test format"],
      title: "What a risk adjustment coding test looks like",
      answer: "Usually: a set of de-identified charts (often 10–25), a time limit, sometimes an open code book or encoder. For each chart you list the supported ICD-10-CM codes (and sometimes the HCCs), and may be asked which codes you would **not** submit and why. Scores weigh accuracy over speed. Ask the recruiter which code year and which HCC version the test uses.",
      sources: [], verification: TEAM,
    },
    {
      id: "ct02", type: "qa", level: "Basic", tags: ["test format", "e/m"],
      title: "What an E/M coding test looks like",
      answer: "Office notes to level (new or established, MDM or time), sometimes with modifiers and add-ons, and ICD-10-CM for the visit's diagnoses. Show your working: write the three MDM elements before the code. Many tests ask for the **lowest supported** answer when it is borderline — they are testing compliance, not generosity.",
      sources: [], verification: TEAM,
    },
    {
      id: "ct03", type: "note", level: "Intermediate", tags: ["practice"],
      title: "A timed practice run with this workbook",
      body: [
        { md: "Set a timer for **45 minutes** and code charts c01–c08 in [Chart scenarios 1–8](/prep/hcc-em/charts) without opening the keys: ICD-10-CM codes in order, the V28 HCCs, the E/M level. Then score yourself with each key's scoring rule." },
        { table: { columns: ["Score", "What it means", "Next"], rows: [
          ["90% or more", "Ready for a test", "Do c09–c15 ([Chart scenarios 9–15](/prep/hcc-em/charts-2)) under the same timer"],
          ["70–89%", "Rules known, details slipping", "Re-read the trap in each chart you missed"],
          ["Below 70%", "Rules not yet automatic", "Re-do [ICD-10-CM for risk adjustment](/prep/hcc-em/icd10-risk) and [E/M foundations](/prep/hcc-em/em-foundations)"],
        ] } },
      ],
      sources: [], verification: REVIEWED,
    },
    {
      id: "ct04", type: "qa", level: "Basic", tags: ["test tips"],
      title: "Test-taking rules",
      answer: "- Read the assessment and plan first; look back for support.\n- Never code from a problem list, medication list or score.\n- Outpatient: no \"probable\" diagnoses.\n- Combination codes before separate ones (\"with\").\n- If a stage, type or link is missing, write \"query\" — tests often give marks for it.\n- Leave 5 minutes to check laterality and 7th characters.",
      sources: [], verification: REVIEWED,
    },
  ],
};
