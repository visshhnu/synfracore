// PREP17 — chart scenarios c09–c15 (the data and answer-key builder live in
// charts.ts; split for page weight).
import type { PrepSection } from "../types";
import { CHART_CASES, CHARTS_INTRO_KEY, toItem } from "./charts";

export const charts2: PrepSection = {
  slug: "charts-2",
  title: "Chart scenarios 9–15",
  intro: `Invented office visits 9–15 of 15. ${CHARTS_INTRO_KEY}`,
  items: CHART_CASES.slice(8).map(toItem),
};
