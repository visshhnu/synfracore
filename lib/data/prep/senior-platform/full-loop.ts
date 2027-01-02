// Senior platform workbook: Mock B, a full loop on one static page. One timed
// coding task with tests (py record fl01), two design prompts, three resume
// probes and a self-scoring rubric. No AI, no login: you score yourself.
import type { PrepSection } from "../types";
import { DL, L, pyTask } from "./sources";

const RUBRIC = [
  { md: "**Score yourself (no AI, no one watching: be strict).** Write each score down with the date." },
  { table: { columns: ["Part", "0", "1", "2"], rows: [
    ["Coding: result", "Tests fail", "Most tests pass", "All tests pass"],
    ["Coding: process", "Silent, no plan", "Some explanation", "Plan first, then code, then tests, said aloud"],
    ["Coding: edge cases", "Crashes on bad input", "Handles some", "Skips bad lines and counts them, handles one-request routes"],
    ["Design A", "Under 6 on the rubric", "6–8", "9 or more of 12"],
    ["Design B", "Under 6 on the rubric", "6–8", "9 or more of 12"],
    ["Resume probe 1", "Vague or inflated", "True but no detail", "Measured, yours, with a failure"],
    ["Resume probe 2", "Vague or inflated", "True but no detail", "Specific, with a rejected option"],
    ["Resume probe 3", "Bluffs", "Admits it, no more", "Admits it, then shows what you would check first"],
  ] } },
  { md: `**Reading your score (out of 16).** Below 8: work the section for your lowest part for a week, then repeat. 8–12: repeat the loop in a week with new prompts from ${L("design", "the design scenarios")}. Above 12: you are ready for real loops; keep one mock a week. These bands are a practice guide, not a company's bar.` },
];

export const fullLoop: PrepSection = {
  slug: "full-loop",
  title: "Mock B: a full loop",
  intro: `A practice loop on one page, about two hours. Do it in one sitting, with a timer, out loud, with no AI help. Part 1 is coding (45 minutes), part 2 two design rounds (35 minutes each), part 3 three resume probes (5 minutes each). Then score yourself with the rubric. For the multiple-choice mock, use ${L("/practice/prep-senior-platform-mock", "Mock A")}.`,
  items: [
    pyTask("fl01", { level: "Advanced", title: "The full loop: coding, two designs, three resume probes", tags: ["mock", "coding", "design", "resume"],
      task: [
        "**Part 1: coding (45 minutes).** Write `slo_report(lines, slo_error=0.01, slo_p95_ms=300)`. Each log line is `<iso-time> <method> <route> <status> <latency_ms>`. Count lines that do not match as `skipped`. For each route return requests, error rate (status 500 or above), p95 latency (nearest-rank) and `breach` (error rate above the limit, or p95 above the limit). Sort breaching routes first, then by error rate (highest first), then by route. The tests are in the file; the starter in the downloads has empty function bodies.",
        "**Part 2: design A (35 minutes).** \"Our platform team runs two OpenShift clusters for thirty product teams. Teams wait days for a new environment. Design self-service environments.\" Use the six steps.",
        "**Part 2: design B (35 minutes).** \"A payment service must keep working if one cloud region fails. Design it.\" Ask for the numbers you need before you draw.",
        "**Part 3: resume probes (5 minutes each).** Pick the three strongest lines on your own resume and answer these aloud: (1) \"How exactly was that measured, and which part was yours?\" (2) \"What did you consider and reject?\" (3) \"Have you done this at a larger scale?\" (answer honestly if not).",
      ].join("\n\n"),
      tryIn: `Download the [starter file](${DL}/py/fl01.py) for part 1 ([all files](${DL}/README.md)). Close everything else. Timer on. Say everything aloud; record yourself if you can. Open the solution only after all three parts.`,
      after: RUBRIC }),
  ],
};
