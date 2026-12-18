// Per-page exception to the site-wide print block (app/globals.css "PRINT
// PROTECTION": `body * { display: none !important }` plus a "protected"
// notice). Render <PrintException scope=".my-area" /> on a page whose
// printing is a feature; only that area (and the elements containing it)
// print. Every page without it keeps the copy protection.
//
// The global rule is !important, so the override must name a display value:
// `revert` (the browser default). Inline display styles inside the area are
// lost in print, so give flex rows className="print-flex" to keep them flex.
// Elements marked .no-print inside the area stay hidden.
// Used by: /prep/<wb>/print, /resume-builder, /roadmaps/<slug>/certificate.
// Checked in a browser (print media) before merge; see OPERATIONAL-GUIDE.

/** The CSS for one printable area. Pure, so it can be tested. */
export function printExceptionCss(scope: string): string {
  if (!/^\.[a-z][a-z0-9-]*$/.test(scope)) throw new Error(`printExceptionCss: "${scope}" must be one class selector`);
  const s = `html body ${scope}`;
  return `@media print {
  html body *:has(${scope}), ${s}, ${s} * { display: revert !important; }
  ${s} .print-flex { display: flex !important; }
  ${s} .no-print { display: none !important; }
  html body::after { content: none !important; display: none !important; }
}`;
}

export default function PrintException({ scope }: { scope: string }) {
  return <style>{printExceptionCss(scope)}</style>;
}
