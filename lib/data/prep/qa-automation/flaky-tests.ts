// QA & Test Automation workbook: flaky tests, measured with seeded runs and
// fixed by waiting on the condition, not by retrying.
import type { PrepSection } from "../types";
import { B, checked, note, onceTask, qa, S, unchecked } from "./sources";

export const flakyTests: PrepSection = {
  slug: "flaky-tests",
  title: "Flaky tests",
  intro: "A flaky test passes and fails on the same code. The practice app has a deterministic flaky mode, so you can watch a test go flaky on exactly the same runs every time, then fix it.",
  items: [
    qa("fl01", { level: "Basic", title: "What counts as a flaky test", tags: ["flaky", "basics"], volatile: true, sources: [S.pwRetries],
      v: checked("Read on playwright.dev (retries) on 2026-12-29: \"flaky\" is a test that \"failed on the first run, but passed when retried\"."),
      answer: "A test is **flaky** when it gives different results on the same code and environment. Playwright's report names it exactly: a test that failed on the first run but passed when retried. The cost is trust: once people expect random failures, they re-run red builds without reading them, and a real regression slips through looking like \"just the flaky one\".\n\nFlakiness can come from the **test** (bad waits, shared data), the **app** (a real race condition users also hit) or the **environment** (slow CI, network). Don't assume it's the test: sometimes the flaky test has found a real bug." }),
    note("fl02", { level: "Basic", title: "The usual causes, and the fix for each", tags: ["flaky", "causes"],
      body: [
        { table: { columns: ["Cause", "Symptom", "Fix"], rows: [
          ["Fixed sleeps / reading once", "Fails on slower runs", "Wait for the condition: web-first assertions, explicit waits (fl05, se08)"],
          ["Shared or leftover data", "Fails when run with others, or in another order", "Isolate data per test; reset or unique ids (dt04, dt08)"],
          ["Test order dependence", "Passes alone, fails in the suite", "Each test sets up its own state (fl09)"],
          ["Real race in the app", "Fails on fast machines too, rarely", "Report it as a bug; it affects users"],
          ["Animations, layout moving", "Click lands on the wrong element", "Assert the final state; actionability checks (pw06)"],
          ["Time, dates, timezones", "Fails around midnight or month end", "Control the clock; fix the timezone (TZ) in CI"],
          ["Network and third parties", "Timeouts on external calls", "Mock what you don't own (pw13); retry only infrastructure errors"],
          ["Resource limits on CI", "Timeouts only on CI", "Fewer workers, more memory, check what else runs"],
        ] } },
      ] }),
    note("fl03", { level: "Basic", title: "The practice app's flaky mode", tags: ["flaky", "practice-app"],
      body: [
        { md: "Open `/products?flaky=1&seed=N`. For each seed, the product list is either drawn at once or after a 900 ms delay; which seeds are slow is fixed by a small hash of the seed, so a run is **repeatable**: seeds 1, 4 and 7 are slow, the other seeds from 1 to 10 are fast. Without `flaky=1` the page behaves normally." },
        { md: "Real flaky tests aren't this convenient, but the mechanism is the same: the test reads the page before the page is ready, and whether it's ready depends on timing. A seeded flaky mode lets you prove a fix: the bad test fails on the same 3 of 10 seeds every time, and the fixed one passes all 10." },
      ] }),
    qa("fl04", { level: "Intermediate", title: "Measuring flakiness: run it many times", tags: ["flaky", "measure"],
      v: unchecked("The `--repeat-each` and `--fail-on-flaky-tests` flags were not re-read on playwright.dev on 2026-12-29; check the CLI page before quoting them."),
      answer: "One pass proves little. To check a test is stable, run it many times on purpose: `npx playwright test my.spec.ts --repeat-each=20`, or a loop over seeds as in fl05. Report a **flake rate** (\"failed 3 of 20\"), and after a fix, run the same count again: 0 of 20 is evidence, 1 green run is not.\n\nOn CI, track per-test history: tests reported as flaky by the runner, how often, since when. Some teams make the build fail on any flaky result (Playwright has an option for this) so flakiness can't hide behind retries." }),
    onceTask("fl05", { level: "Intermediate", title: "Make a test flaky on purpose, then fix it", tags: ["flaky", "playwright", "waiting"],
      task: "Over seeds 1 to 10 of the flaky mode, read the product count after `waitForTimeout(500)` and report which seeds fail. Then fix the test with a web-first assertion and show it passes every seed.",
      after: [{ md: "The fixed version is not a longer sleep and not a retry: `expect(page.getByRole('status')).toHaveText('12 products')` keeps checking until the text is right (up to the 5-second assertion timeout), so it passes as soon as the list arrives on fast seeds and waits on slow ones. A 1-second sleep would also \"pass\" here, and fail on the first slower CI machine." }] }),
    qa("fl06", { level: "Intermediate", title: "Why retries are not a fix", tags: ["flaky", "retries"], volatile: true, sources: [S.pwRetries],
      v: checked("Read on playwright.dev (retries) on 2026-12-29: retries are configured with `retries`, and results are classed as passed, flaky or failed."),
      answer: "Retries make a flaky test *report* green; they don't make it correct. They also hide real intermittent bugs, slow the pipeline down (a failing test runs up to three times), and let the flake rate grow unnoticed.\n\nReasonable use: a small retry count on CI to absorb genuinely external noise (a runner hiccup), **plus** a rule that every test reported as flaky gets a ticket and an owner. Fix the cause: wait on conditions (fl05), isolate data (dt04), mock what you don't own (pw13). In the interview, say \"I'd use retries to keep the pipeline moving and the flaky report to drive fixes\", never \"I'd add retries\"." }),
    qa("fl07", { level: "Intermediate", title: "Waiting on the right thing", tags: ["flaky", "waiting"],
      answer: "Wait for what the *user* waits for, not for time:\n\n- Text or state on the page: `await expect(locator).toHaveText(...)`, `toBeVisible()`, `toHaveCount(n)`.\n- A URL change: `await expect(page).toHaveURL(...)` or `page.waitForURL(...)`.\n- A specific network response, when the UI gives no signal: start `page.waitForResponse(...)` *before* the click that causes it.\n- Something that isn't a locator (a value in the API, a file appearing): `expect.poll(() => fetchCount()).toBe(1)`.\n\nAvoid `waitForTimeout` in committed tests, and avoid waiting for \"network idle\" as a general fix: background requests can keep a page busy forever, or finish before the part you need is drawn." }),
    qa("fl08", { level: "Intermediate", title: "Quarantine: a process, not a dumping ground", tags: ["flaky", "process"],
      answer: "When a flaky test blocks everyone and can't be fixed today, **quarantine** it: move it out of the blocking gate into a non-blocking job, with a ticket, an owner and a date. Keep running it there so you can see whether a fix works.\n\nRules that keep quarantine honest: a size limit (\"no more than 10 tests\"), a time limit (fix or delete within two sprints), and a weekly look at the list. A quarantine with no limits becomes a place where coverage silently disappears." }),
    qa("fl09", { level: "Intermediate", title: "Order dependence and shared state", tags: ["flaky", "isolation"],
      answer: "A test that only passes after another test has run (or only when it runs *first*) is order dependent. It shows up when you add workers, shard, or run one file alone. Find it by running tests in a different order or alone; fix it by giving every test its own setup (dt03, dt04) and never relying on state another test created.\n\nThe browser side is mostly handled for you: Playwright gives every test a fresh browser context. The server side isn't: the practice app's single in-memory store is shared, which is why its tests reset before each test and the browser tasks ran with one worker." }),
    note("fl10", { level: "Intermediate", title: "A flaky-test triage checklist", tags: ["flaky", "checklist"],
      body: [
        { md: "When a test is reported flaky:" },
        { md: "1. **Get the evidence:** the trace or screenshot of the failing attempt and of a passing one. Compare them.\n2. **Reproduce:** run it 20 times alone, then 20 times with the rest of its file, then under CI-like load (fewer CPUs, more workers).\n3. **Classify:** timing (the page wasn't ready), data (state from elsewhere), environment (CI only), or **product** (a real race users hit).\n4. **Fix the cause**, not the symptom: condition waits, isolated data, controlled clock, a mock for third parties, or a bug report for the app.\n5. **Prove it:** the same 20 runs, all green.\n6. **Record it:** what caused it, so the team's checklist (td11) grows." },
        { md: `The first two steps alone often reveal the answer: in fl05, the failing attempts all read \"Loading…\". See also [Troubleshooting](${B}/troubleshooting) t02 and t03.` },
      ] }),
  ],
};
