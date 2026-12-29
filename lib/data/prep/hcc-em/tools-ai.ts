// PREP17 — "Tools and AI" (8 items). No vendor is named or endorsed.
import type { PrepSection } from "../types";
import { REVIEWED, TEAM } from "./common";

export const toolsAi: PrepSection = {
  slug: "tools-ai",
  title: "Tools and AI",
  intro: "Encoders, suggestion engines and AI: what they are good for, and why the coder still owns every code.",
  items: [
    {
      id: "t01", type: "qa", level: "Basic", tags: ["encoder"],
      title: "What does an encoder do?",
      answer: "An encoder is a searchable code book: it walks the Index and Tabular with you, shows instructional notes (Excludes, code first, use additional), and often edits for combinations. It speeds up lookup; it does not read the record. If an encoder path and the Tabular disagree, the **Tabular and the Guidelines** win.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "t02", type: "qa", level: "Intermediate", tags: ["cac", "nlp"],
      title: "Computer-assisted coding (CAC) and suggestion engines",
      answer: "CAC tools use natural language processing to find diagnosis words in notes and suggest codes, often highlighting the sentence. Good for: speed on long records, not missing a buried condition. Risky for: negations (\"no evidence of CHF\"), history sections, problem lists, copied text — places where words appear without support. Every suggestion is **accepted, changed or rejected** by the coder.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "t03", type: "qa", level: "Intermediate", tags: ["ai", "validation"],
      title: "AI suggests an HCC: what do you check?",
      answer: "The same as any code: 1) Is it the **provider's** statement, in an acceptable, signed, face-to-face note of the right year? 2) Is there **MEAT** for it at that visit? 3) Is the code the most specific the words allow — no more? 4) Does a hierarchy make it redundant? If any answer is no, reject it and record why. The AI's confidence score is not evidence.",
      sources: [], verification: TEAM,
    },
    {
      id: "t04", type: "qa", level: "Intermediate", tags: ["ai", "audit trail"],
      title: "Audit trail for tool suggestions",
      answer: "Keep who accepted each suggestion, when, and the record line that supports it. In an audit, \"the tool suggested it\" is not a defence; \"page 3, assessment: CKD 3b, eGFR 38, nephrology referral\" is. In our team acceptance rates by coder are reviewed monthly: a coder who accepts almost everything gets a second-level review.",
      sources: [], verification: TEAM,
    },
    {
      id: "t05", type: "qa", level: "Intermediate", tags: ["suspects", "analytics"],
      title: "Suspect lists from analytics",
      answer: "Analytics may flag \"suspects\": a member on insulin with no diabetes code this year, a dialysis claim with no ESRD code. A suspect is a **reason to look**, or a reason for the provider to evaluate the patient — never a code. Sending a suspect list to providers as \"please add these diagnoses\" is the leading pattern auditors look for.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "t06", type: "qa", level: "Basic", tags: ["phi", "security"],
      title: "Protecting patient data",
      answer: "Use only the systems your employer approves; never paste record text into a public AI chatbot or personal email; access only the records your work needs (the HIPAA \"minimum necessary\" idea); lock the screen; report a suspected breach at once. Offshore and remote coders often sign extra access rules — follow them exactly.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "t07", type: "qa", level: "Basic", tags: ["ehr"],
      title: "Finding things fast in an EHR",
      answer: "Know where each piece lives: the **assessment and plan** (diagnoses with MEAT), the **HPI** (status and specificity words), **results** (what was reviewed), **orders** (what was ordered), **signature block** (who, credentials, date), **visit type** (in person or telehealth). For risk adjustment, read the A/P first, then look back for support.",
      sources: [], verification: REVIEWED,
    },
    {
      id: "t08", type: "qa", level: "Intermediate", tags: ["interview", "ai"],
      title: "\"Will AI replace risk adjustment coders?\"",
      answer: "\"In our team AI handles the first pass and finds conditions faster, and we review more charts per hour because of it. What it cannot do is take responsibility: someone has to judge support, catch negations and copied text, write non-leading queries, and defend each code in an audit. That judgement is the job — and it is why accuracy, not speed, is how we are measured.\"",
      sources: [], verification: TEAM,
    },
  ],
};
