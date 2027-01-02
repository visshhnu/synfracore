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
import { hccEm } from "./hcc-em";
import { sre } from "./sre";
import { seniorPlatform } from "./senior-platform";

/** Every workbook, including any in expert review (status "review"): the
 * /prep/<wb> pages build from this, and getWorkbook reads it. */
export const allPrepWorkbooks: PrepWorkbook[] = [homeHealth, mis, excelVba, devops, k8sOpenshift, cloud, aiDevops, soc, dataEngineer, aiEngineer, qaAutomation, hccEm, sre, seniorPlatform];

/** Listed workbooks only (no status): every hub, card, sitemap and
 * dashboard list reads this, so a review workbook appears nowhere. */
export const prepWorkbooks: PrepWorkbook[] = allPrepWorkbooks.filter((w) => !w.status);

export function getWorkbook(slug: string): PrepWorkbook | undefined {
  return allPrepWorkbooks.find((w) => w.slug === slug);
}

/** False for a workbook in expert review. */
export function isListedWorkbook(slug: string): boolean {
  return prepWorkbooks.some((w) => w.slug === slug);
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
