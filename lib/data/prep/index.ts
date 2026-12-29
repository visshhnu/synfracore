// Prep Workbooks registry. Pure: no DOM, network or database, so the
// progress route (lib/progress/prepProgress.ts), the static pages and
// scripts/check-prep.mjs all read the same data.
import type { PrepItem, PrepSection, PrepWorkbook } from "./types";
import { homeHealth } from "./home-health";
import { mis } from "./mis";
import { excelVba } from "./excel-vba";
import { devops } from "./devops";
import { k8sOpenshift } from "./k8s-openshift";
import { cloud } from "./cloud";
import { aiDevops } from "./ai-devops";
import { soc } from "./soc";
import { dataEngineer } from "./data-engineer";
import { aiEngineer } from "./ai-engineer";
import { qaAutomation } from "./qa-automation";

export const prepWorkbooks: PrepWorkbook[] = [homeHealth, mis, excelVba, devops, k8sOpenshift, cloud, aiDevops, soc, dataEngineer, aiEngineer, qaAutomation];

export function getWorkbook(slug: string): PrepWorkbook | undefined {
  return prepWorkbooks.find((w) => w.slug === slug);
}

export function getSection(workbook: string, section: string): PrepSection | undefined {
  return getWorkbook(workbook)?.sections.find((s) => s.slug === section);
}

/** The section an item lives in (for links to /prep/<wb>/<section>#<item>). */
export function findItem(workbook: string, itemId: string): { section: PrepSection; item: PrepItem } | undefined {
  for (const section of getWorkbook(workbook)?.sections ?? []) {
    const item = section.items.find((i) => i.id === itemId);
    if (item) return { section, item };
  }
  return undefined;
}

export function workbookItemIds(workbook: PrepWorkbook): string[] {
  return workbook.sections.flatMap((s) => s.items.map((i) => i.id));
}
