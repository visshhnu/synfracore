// Phase 8: a path's step definitions → the compact PathStep[] the page and
// the dashboard count progress over. Reads the workbooks, so it runs at
// build time / on the server only (never import it from a client component).
import type { LearningPath } from "@/lib/data/paths/types";
import { getWorkbook } from "@/lib/data/prep";
import { sectionHref } from "@/lib/progress/present";
import { PREP_ACADEMY } from "@/lib/progress/prepAcademy";
import type { PathStep } from "./progress";

export function resolvePath(path: LearningPath): PathStep[] {
  return path.steps.map((s): PathStep => {
    switch (s.kind) {
      case "lessons":
        return { title: s.title, kind: s.kind, base: `${s.academy}|${s.technology}|`, groups: s.sections.map((sec) => ({ h: sectionHref(s.academy, s.technology, sec), ids: [sec] })) };
      case "prep": {
        const wb = getWorkbook(s.workbook);
        const part = wb?.printParts?.find((p) => p.slug === s.part);
        const groups = (part?.sections ?? []).map((slug) => {
          const sec = wb!.sections.find((x) => x.slug === slug);
          return { h: `/prep/${s.workbook}/${slug}`, ids: sec ? sec.items.map((i) => i.id) : [] };
        });
        return { title: s.title, kind: s.kind, base: `${PREP_ACADEMY}|${s.workbook}|`, anchor: true, groups };
      }
      case "emr":
        return { title: s.title, kind: s.kind, base: "emr:", groups: s.cases.map((c) => ({ h: `/emr-practice/${c}`, ids: [c] })) };
      case "mock":
        return { title: s.title, kind: s.kind, base: "set:", groups: [{ h: `/practice/${s.set}`, ids: [s.set] }] };
    }
  });
}
