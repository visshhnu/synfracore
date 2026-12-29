// QA & Test Automation workbook: accessibility (axe-core through Playwright,
// keyboard checks) and visual testing.
import type { PrepSection } from "../types";
import { checked, note, onceTask, qa, S, unchecked } from "./sources";

export const accessibilityVisual: PrepSection = {
  slug: "accessibility-visual",
  title: "Accessibility and visual testing",
  intro: "Automated accessibility checks catch a real share of problems cheaply, and the practice app has one planted for you to find. The rest needs a person with a keyboard and a screen reader. Visual testing closes the section.",
  items: [
    qa("ax01", { level: "Basic", title: "WCAG in one minute", tags: ["accessibility", "wcag"], volatile: true, sources: [S.wcag22, S.wcagOverview],
      v: checked("Read on w3.org on 2026-12-29: WCAG 2.2 is a W3C Recommendation (5 October 2023, updated 12 December 2024) with conformance levels A (lowest), AA and AAA (highest); W3C encourages using the latest version; WCAG 3 is an early draft, not a standard."),
      answer: "The **Web Content Accessibility Guidelines (WCAG)** from the W3C are the standard most laws and company policies point to. The current version is **WCAG 2.2** (a W3C Recommendation since October 2023, updated December 2024); WCAG 3 is still an early draft.\n\nIts success criteria are grouped under four principles, **POUR**: Perceivable (text alternatives, captions, contrast), Operable (keyboard, enough time, no seizures), Understandable (readable, predictable, help with errors) and Robust (works with assistive technology). Each criterion has a level: **A** (minimum), **AA** (the usual target in contracts and policies) and **AAA** (highest, rarely required for a whole site)." }),
    qa("ax02", { level: "Basic", title: "What automated checks catch, and what they miss", tags: ["accessibility", "automation"], volatile: true, sources: [S.axe, S.pwA11y],
      v: checked("Read on 2026-12-29: the axe-core README (\"find on average 57% of WCAG issues automatically\"; tags wcag2a, wcag2aa, wcag21aa, wcag22aa; WCAG 2.2 rules off by default) and Playwright's accessibility-testing page (automated tests catch some common problems; \"many accessibility problems can only be discovered through manual testing\")."),
      answer: "Rule engines such as **axe-core** check the page's markup: images without text alternatives, form fields without labels, colour contrast, buttons without names, wrong ARIA. axe-core's own README says it finds **on average 57% of WCAG issues** automatically. Playwright's docs make the same point from the other side: many problems can only be found by manual testing.\n\nAutomation can't tell whether an image's alt text is *meaningful*, whether the focus order makes sense, or whether a screen-reader user can actually finish checkout. So: run axe on every page in CI to stop regressions, and test key journeys by hand (ax06). Note that axe's WCAG 2.2 rules are off by default; ask for the `wcag22aa` tag to include them." }),
    onceTask("ax03", { level: "Intermediate", title: "Scan pages with axe-core through Playwright", tags: ["accessibility", "axe", "playwright"],
      task: "Scan the products page and the sign-in page for WCAG 2.0, 2.1 and 2.2 A and AA rules, print each violation's rule, impact and count, and assert the exact list of rules found.",
      after: [{ md: "The planted issue: the logo `<img>` on the products page has no `alt` attribute (rule **image-alt**, critical). The sign-in page shows the same logo *with* alt text and passes. While writing this task, axe also caught an **unplanned** problem: the \"Add to cart\" buttons had an `aria-label` (\"Add Desk Lamp to cart\") that didn't contain their visible text, so a voice-control user saying \"click Add to cart\" couldn't reach them (rule label-content-name-mismatch). The practice app was fixed to `Add to cart: Desk Lamp`, and every test that used the old name was updated. Asserting the exact list, not just \"no violations\", is what makes a known issue visible without blocking the build." }] }),
    qa("ax04", { level: "Intermediate", title: "What WCAG 2.2 added", tags: ["accessibility", "wcag"], volatile: true, sources: [S.wcag22],
      v: checked("Read on w3.org (WCAG 2.2) on 2026-12-29: new criteria at A and AA include 2.4.11 Focus Not Obscured (Minimum, AA), 2.5.7 Dragging Movements (AA), 2.5.8 Target Size (Minimum, AA), 3.2.6 Consistent Help (A), 3.3.7 Redundant Entry (A) and 3.3.8 Accessible Authentication (Minimum, AA); 4.1.1 Parsing is removed."),
      answer: "New success criteria at A and AA, the levels most teams target:\n\n- **2.4.11 Focus Not Obscured (Minimum), AA:** a focused element isn't completely hidden by sticky headers or banners.\n- **2.5.7 Dragging Movements, AA:** anything done by dragging also works with a single tap or click.\n- **2.5.8 Target Size (Minimum), AA:** small click targets need a minimum size or enough spacing (the criterion gives the numbers and exceptions).\n- **3.2.6 Consistent Help, A:** help links appear in the same place across pages.\n- **3.3.7 Redundant Entry, A:** don't make people type the same information twice in one process.\n- **3.3.8 Accessible Authentication (Minimum), AA:** signing in doesn't depend on a memory or puzzle test without an alternative (allow paste and password managers).\n\n**4.1.1 Parsing** was removed. The AAA additions are listed in the standard." }),
    onceTask("ax05", { level: "Intermediate", title: "Keyboard check: Tab order and Enter", tags: ["accessibility", "keyboard", "playwright"],
      task: "On the sign-in page, press Tab through every control and check the order a keyboard user meets them, then check that Enter in the password box submits the form." }),
    note("ax06", { level: "Basic", title: "The manual checks automation can't do", tags: ["accessibility", "manual"],
      body: [
        { md: "Ten minutes per key journey, by hand:" },
        { md: "1. **Keyboard only:** unplug the mouse. Can you reach and use everything, see where focus is, and never get trapped?\n2. **Screen reader:** NVDA (free, Windows) or VoiceOver (macOS, iOS). Do headings, buttons and form errors make sense when read aloud, in order?\n3. **Zoom to 200% and 400%:** nothing cut off, no sideways scrolling for text.\n4. **Contrast and colour:** information isn't given by colour alone (the error is red *and* says what's wrong).\n5. **Meaning of text alternatives:** \"logo\" vs \"Practice shop home\"; a decorative image should have empty alt text.\n6. **Error handling:** after a wrong password, is the error announced and does focus go somewhere useful?\n7. **Motion:** animations can be reduced; nothing flashes." },
        { md: "Record what you checked and on which browser and screen reader. Accessibility bugs are bugs: same report format, severity by impact on the user (fd11, fd12)." },
      ] }),
    qa("ax07", { level: "Intermediate", title: "Visual regression testing", tags: ["visual", "screenshots"],
      v: unchecked("Playwright's visual comparisons page (toHaveScreenshot, update flag, thresholds) was not read on 2026-12-29; no screenshot comparison ran for this workbook. Check the current API before use."),
      answer: "A **visual test** takes a screenshot and compares it with an approved **baseline** image; differences above a threshold fail the test and show a diff image. Playwright has this built in (`await expect(page).toHaveScreenshot()`, with a command-line flag to update baselines); hosted services add review workflows.\n\nIt catches what functional tests can't: a broken layout, overlapping text, a missing icon, a CSS change that moved the Pay button off-screen. Use it on a few stable, important screens and components, not on every page." }),
    note("ax08", { level: "Intermediate", title: "Making visual tests stable", tags: ["visual", "flaky"],
      body: [
        { md: "Screenshots differ for many reasons that aren't bugs:" },
        { table: { columns: ["Source of noise", "Fix"], rows: [
          ["Fonts and anti-aliasing differ by OS", "Create and compare baselines on the same OS and browser, usually in CI's container, not on laptops"],
          ["Dynamic content: dates, ads, random data", "Fix the clock and data; mask or hide changing regions"],
          ["Animations and carets", "Disable animations for screenshots; wait for the final state"],
          ["Loading images and web fonts", "Wait for them to load before the screenshot"],
          ["Different viewport sizes", "Set the viewport explicitly per test"],
        ] } },
        { md: "Review baseline updates like code: an \"update all snapshots\" commit that nobody looks at turns a visual bug into the new baseline." },
      ] }),
  ],
};
