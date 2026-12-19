// Home Health — "SDOH and Z codes, made simple". Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh2.py
// (SDOH), 2026-12-19; this file is now the source.
//
// ONE SDOH RULE with EMR v3 (tech lead, 2026-12-16; docs/tasks/
// sdoh-alignment-note.md): an OASIS answer is a SCREEN; the CODE follows
// what the record documents. The OASIS item → code table below is BUILT
// from lib/emr-practice/sdohRules.ts (SDOH_ITEM_CODE, SDOH_INDEX_ENTRIES),
// so the workbook and the EMR can't drift apart. Changes from the source:
// - "Don't use Z60.4" removed: the FY 2027 Index sends "Isolation, social"
//   to Z60.4 ("Social isolation" is an inclusion term). Loneliness alone
//   indexes to R45.89, a symptom code that needs the provider.
// - "M1100 lives alone → Z60.2" removed: Z60.2 needs a documented risk or
//   unmet need for help at home (I.C.21.c.17).
// - D0700 threshold "Often/always" → 2, 3 or 4, the same as B1300.
// - Z59.86- and Z59.1- written with the dash (FY 2027 subcategories).
import type { PrepSection } from "../types";
import { SDOH_INDEX_ENTRIES, SDOH_ITEM_CODE } from "@/lib/emr-practice/sdohRules";
import { CODE_DESCRIPTIONS } from "../codeDescriptions";
import { CMS_OASIS, GUIDELINES_FY27, ICD_FILES_FY27, needsCms, sourceChecked } from "./sources";

/** What each SDOH item screens for, and what the record must document.
 * One entry per key of SDOH_ITEM_CODE — a missing one fails the build. */
const ITEM_TEXT: Record<string, { item: string; screen: string; documented: string }> = {
  B1300: {
    item: "**B1300** Health literacy – how often the patient needs help reading material from the doctor or pharmacy",
    screen: "2 Sometimes, 3 Often or 4 Always",
    documented: "The record shows the patient needs help reading or understanding health information.",
  },
  D0700: {
    item: "**D0700** Social isolation – how often the patient feels lonely or isolated from those around them",
    screen: "2 Sometimes, 3 Often or 4 Always",
    documented: "The record describes **social isolation** (cut off from people, lost contact). Loneliness only → no code from the OASIS answer: loneliness indexes to R45.89, a symptom code that needs the provider. Flag it to the clinician.",
  },
  M1100: {
    item: "**M1100** Living situation",
    screen: "Row A – lives alone",
    documented: "Living alone **plus** a documented risk or unmet need for help at home (I.C.21.c.17). Lives alone with no risk documented → no code.",
  },
  A1255: {
    item: "**A1255** Transportation – in the past 12 months, has a lack of reliable transportation kept the patient from medical appointments",
    screen: "0 – Yes (in A1255, 0 means Yes)",
    documented: "The record documents missed or unreachable care because of transport.",
  },
};

function itemRows(): string[][] {
  return Object.keys(SDOH_ITEM_CODE).map((key) => {
    const t = ITEM_TEXT[key];
    if (!t) throw new Error(`sdoh.ts: no ITEM_TEXT for ${key} (it is in SDOH_ITEM_CODE)`);
    const code = SDOH_ITEM_CODE[key];
    const index = (SDOH_INDEX_ENTRIES[code] ?? []).map((e) => `"${e}"`).join(", ");
    return [t.item, t.screen, `**${code}** ${CODE_DESCRIPTIONS[code] ?? ""}`, t.documented, index];
  });
}
const extra = Object.keys(ITEM_TEXT).filter((k) => !(k in SDOH_ITEM_CODE));
if (extra.length) throw new Error(`sdoh.ts: ITEM_TEXT has ${extra.join(", ")}, which sdohRules.ts does not`);

export const sdoh: PrepSection = {
  slug: "sdoh",
  title: "SDOH and Z codes, made simple",
  intro: "SDOH = social determinants of health: the patient's life outside the body (money, home, food, transport, family support, reading ability) that affects their health and care. The same rule as the Practice EMR: an OASIS answer is a screen; the code follows what the record documents.",
  items: [
    {
      id: "sdoh-ladder", type: "note", level: "Basic", tags: ["sdoh", "z-codes"],
      title: "What SDOH is, and the Z55–Z65 ladder",
      body: [
        { md: "ICD-10-CM has **Z codes Z55–Z65** for these problems. In home health they matter because they change the care plan: a patient who lives alone and can't read the medicine label needs a different plan from one with a full-time caregiver." },
        {
          table: {
            columns: ["Category", "Theme", "Memory hook", "Common home health codes"],
            rows: [
              ["Z55", "Education and literacy", "55 = **school**", "Z55.6 problems related to health literacy, Z55.0 illiteracy and low-level literacy"],
              ["Z56", "Employment", "56 = **job**", "Z56.0 unemployment"],
              ["Z57", "Occupational exposure", "57 = job **hazards**", "Rare in home health"],
              ["Z58", "Physical environment", "58 = **water / air**", "Z58.6 inadequate drinking-water supply"],
              ["Z59", "Housing and money", "59 = **home, food, transport, money** (the biggest one)", "Z59.82 transportation insecurity, Z59.41 food insecurity, Z59.86- financial insecurity, Z59.0- homelessness, Z59.1- inadequate housing"],
              ["Z60", "Social environment", "60 = **alone / society**", "Z60.2 problems related to living alone (only with a documented risk or unmet need); Z60.4 social exclusion and rejection (the Index sends social isolation here)"],
              ["Z62–Z63", "Upbringing; family / support group", "63 = **family**", "Z63.6 dependent relative needing care at home"],
              ["Z64–Z65", "Other psychosocial", "The rest", "—"],
            ],
          },
        },
        { md: "Close cousins outside Z55–Z65 that home health uses a lot: **Z74.2** need for assistance at home and no other household member able to render care, and **Z91.120** intentional underdosing of medication due to financial hardship." },
        { md: "**One-line memory:** School 55, Home-and-money 59, Alone 60, Family 63." },
      ],
      sources: [ICD_FILES_FY27, GUIDELINES_FY27],
      verification: sourceChecked("Category themes and every code checked against the FY 2027 code files (check:prep); Z55–Z65 listed in guideline I.C.21.c.17."),
    },
    {
      id: "sdoh-steps", type: "note", level: "Basic", tags: ["sdoh"],
      title: "How it works in a chart (4 steps)",
      body: [
        {
          md: [
            "1. **Find it**: OASIS answers and clinician notes. SDOH codes may be based on documentation by clinicians other than the provider (RN, therapist, social worker), and on the patient's own report when a clinician or provider signs it off (I.B.14, I.C.21.c.17).",
            "2. **Check it is a documented problem**: \"lives alone, daughter visits daily\" is not a problem; \"lives alone, no one to help with transfers\" is. An OASIS answer alone is a screen, not a code.",
            "3. **Pick the most specific code** from the Index (search \"Problem, related to…\", \"Insecurity\", \"Isolation, social\", \"Living alone\").",
            "4. **Sequence them as additional codes**: in home health they are not an acceptable PDGM primary diagnosis (rule r14; needs verification against the current CMS PDGM diagnosis list).",
          ].join("\n"),
        },
      ],
      sources: [GUIDELINES_FY27],
      verification: sourceChecked("Read against guidelines I.B.14 and I.C.21.c.17 (FY 2027)."),
    },
    {
      id: "sdoh-item-table", type: "note", level: "Intermediate", tags: ["sdoh", "oasis"],
      title: "OASIS item → SDOH code (the same rule as the Practice EMR)",
      body: [
        { md: "A positive screen is **not** a code. Code only what the signed-off record documents. The 2–4 threshold is a common agency convention, not an ICD-10-CM rule: follow your agency's policy." },
        { table: { columns: ["OASIS item", "Positive screen", "Code", "Code it only when the record documents…", "FY 2027 Index entry"], rows: itemRows() } },
        { md: "**Teaching line:** Z60.4 is not \"loneliness\": it is social exclusion, and the Index sends **social isolation** there. Loneliness by itself indexes to R45.89, a symptom code that needs the provider's documentation." },
      ],
      sources: [GUIDELINES_FY27, ICD_FILES_FY27, CMS_OASIS],
      volatile: { lastChecked: "2026-12-19" },
      verification: needsCms("Codes, Index entries and the screen rule come from lib/emr-practice/sdohRules.ts (FY 2027 Index/Tabular, guideline I.C.21.c.17, checked 2026-12-16). The OASIS-E2 item wording and response codes are from the EMR and source workbook."),
    },
    {
      id: "sdoh-mistakes", type: "note", level: "Intermediate", tags: ["sdoh", "mistakes"],
      title: "Tips and mistakes",
      body: [
        {
          md: [
            "- **Mistake:** coding SDOH from an assumption (\"elderly, so probably lonely\"). **Fix:** code only from a documented problem.",
            "- **Mistake:** coding straight from the OASIS answer. **Fix:** the answer is a screen; find the note that documents the problem.",
            "- **Mistake:** using Z60.4 for loneliness. **Fix:** Z60.4 is for documented social isolation; loneliness alone is R45.89 and needs the provider.",
            "- **Mistake:** Z60.2 for everyone who lives alone. **Fix:** only with a documented risk or unmet need for help at home.",
            "- **Mistake:** forgetting SDOH completely. **Fix:** after coding the diseases, scan B1300, A1255, M1100 and D0700 every time: a 20-second habit.",
          ].join("\n"),
        },
      ],
      sources: [GUIDELINES_FY27],
      verification: sourceChecked("Read against guideline I.C.21.c.17 and the FY 2027 Index entries in lib/emr-practice/sdohRules.ts."),
    },
  ],
};
