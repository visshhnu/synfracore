# NAV1 — Workbook wayfinding (all 14 prep workbooks)

Additive, UI-only. No content, numbers or URLs change. Run after PREP19c merges.

## Why (live check 2027-01-02, built-in browser, signed out)
- All 14 workbooks: every section loads (200), the Prev/Next chain is correct end to end, all 14 mocks load, all download links return 200.
- The confusion is wayfinding, not broken links:
  1. A section page never says where you are (no "Section 4 of 21").
  2. Prev/Next is only at the very bottom. An SRE section is about 6 phone screens long.
  3. There's no section menu on a section page. To jump, you go back to the workbook home.
  4. On phones, the long "practice service" note sits above the first question.
  5. The workbook home lists sections with no numbers and no "Continue where you left off".
  6. The last section ends with "Workbook home →" and no clear finish step. Senior Platform shows only one mock link, though the workbook has Mock A and Mock B.

## Changes
1. In `app/prep/[workbook]/[section]/page.tsx`, add a top strip under the breadcrumb: "Section N of M · <workbook>", plus small ← Prev / Next → links. Keep the bottom Prev/Next.
2. Add a collapsible "All sections" menu (`<details>`, no JS needed) listing the numbered sections, with the current one marked and `x/y done` from the existing `usePrepTicks`.
3. Collapse the long environment/practice note into `<details open={false}>` titled "About the practice setup", but only when it's longer than 300 characters. Keep the text unchanged.
4. Workbook home: number the section cards (1, 2, 3…). Add a "Continue: <next unfinished section>" button using the same ticks. If there are no ticks, show "Start: <first section>".
5. Last section: replace the bare "Workbook home →" with a finish block: "Next: take the mock test →" (each workbook's mock link; Senior Platform shows both Mock A and Mock B if both exist), then "Back to workbook home".
6. Add a guard `check:prep-nav`. For every workbook, the chain must be complete, each section shows "Section N of M" with the correct N, and the last section links to that workbook's mock. Add it to predeploy. It must pass on Node 22 and Node 24.

## Don'ts
No copy, number or review-line changes. No new routes. Page-weight guard must still pass.
