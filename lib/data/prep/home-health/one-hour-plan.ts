// Home Health — "Short on time? The 1-hour plan". Converted from
// docs/source-material/prep-workbooks/home-health/build/content_hh3.py
// (QUICK), 2026-12-19; this file is now the source.
import type { PrepSection } from "../types";
import { authorReviewed } from "./sources";

const HH = "/prep/home-health";

export const oneHourPlan: PrepSection = {
  slug: "one-hour-plan",
  title: "Short on time? The 1-hour plan",
  intro: "Interview in a few hours? Do only this, in this order.",
  countLabel: "About 60 minutes",
  items: [
    {
      id: "plan-1h", type: "note", level: "Basic", tags: ["plan"],
      title: "The 1-hour plan",
      body: [
        {
          table: {
            columns: ["Minutes", "Do this"],
            rows: [
              ["10", `[Your doubts answered](${HH}/doubts) + skim the [glossary](${HH}/glossary)`],
              ["15", `[HR round](${HH}/hr-round): say "Tell me about yourself" aloud twice`],
              ["15", `[OASIS item by item](${HH}/oasis-items) + the [SDOH](${HH}/sdoh) memory line`],
              ["10", `[The 15 coding rules](${HH}/coding-rules)`],
              ["10", `[OASIS and PDGM questions](${HH}/oasis-pdgm-questions) (the Basic ones)`],
            ],
          },
        },
        { md: `Practice charts and the mock test are for later days: see the [2-week plan](${HH}/study-plan).` },
      ],
      sources: [],
      verification: authorReviewed("Study plan; no facts."),
    },
  ],
};
