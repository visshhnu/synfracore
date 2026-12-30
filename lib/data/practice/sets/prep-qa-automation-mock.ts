// QA & Test Automation prep workbook: the 40-question mock test (PREP16,
// 2026-12-29). Original questions written with Claude for this workbook from
// its own sections; not real exam questions, not from any vendor, course or
// ISTQB material, and not from any exam dump. Domains: Foundations 5, Test
// design 6, Playwright 8, Selenium 3, API testing 6, Unit tests and data 3,
// CI and flaky tests 5, Performance and accessibility 4. Questions on the
// practice app match the workbook's run records
// (lib/data/prep/qa-automation/runs); changing facts were read in the official
// sources below on 2026-12-29. RAW keeps the correct option first for review;
// balanceAnswerPositions spreads the positions.
// Premium option B (owner, 2026-12-18): label only, no gating.
import type { PracticeQuestion, PracticeSet } from "../types";
import { balanceAnswerPositions } from "../balanceAnswerPositions";

const q = (n: number, domain: string, question: string, options: string[], explanation: string): PracticeQuestion => ({
  id: `prep-qa-automation-mock-${String(n).padStart(2, "0")}`, domain, question, options, correct: 0, explanation,
});

const RAW: PracticeQuestion[] = [
  q(1, "Foundations", "A developer types <= MAX + 1, the code accepts 11 items, and a shopper orders 11 notebooks. Which word names the order for 11 notebooks?", ["Failure", "Error", "Defect", "Root cause"], "The person's slip is the error, the wrong comparison in the code is the defect, and what you observe when it runs is the failure."),
  q(2, "Foundations", "Which statement about testing is true?", ["Testing can show defects are present but cannot prove there are none", "Enough testing proves software is bug-free", "Testing is only useful after coding is finished", "Every input should be tested before release"], "Exhaustive testing is impossible; tests reduce risk and give information. Choose tests by risk."),
  q(3, "Foundations", "A typo in the company name on the home page is best described as:", ["Low severity, high priority", "High severity, low priority", "High severity, high priority", "Low severity, low priority"], "The impact on function is small, but the business wants it fixed at once because everyone sees it."),
  q(4, "Foundations", "Why should most automated checks sit below the UI in the test pyramid?", ["Lower-level tests are faster and point to the exact broken part", "UI tests cannot find bugs", "Unit tests replace the need for any UI test", "API tests never fail"], "Keep a thin layer of UI journeys; test each rule at the lowest level that can catch it."),
  q(5, "Foundations", "After a fix, you run the test that failed to check the fix works. That is:", ["Confirmation testing", "Regression testing", "Smoke testing", "Exploratory testing"], "Confirmation (re-testing) checks the fix; regression testing checks the change broke nothing else."),
  q(6, "Test design", "A quantity field accepts 1 to 10. Which set is three-value boundary analysis?", ["0, 1, 2, 9, 10, 11", "1 and 10", "0, 5, 11", "1, 5, 10"], "Each boundary plus both neighbours. The test at 11 is the one that finds the practice app's BUG-1."),
  q(7, "Test design", "A quantity field accepts whole numbers from 1 to 10. Which values cover the invalid equivalence partitions?", ["0, 50, 2.5 and the text \"2\"", "1 and 10", "5 only", "1, 2, 3 and 4"], "One value per partition: too low, too high, not a whole number, wrong type. The valid partition needs one value such as 5."),
  q(8, "Test design", "In the order decision table, why does the \"not signed in\" rule ignore quantity and product?", ["Authentication is checked first, so the other conditions don't change the result", "Those conditions are never tested", "The table only allows two conditions", "Signed-out users can still place orders"], "\"Doesn't matter\" entries collapse combinations: once the request is unauthenticated, the answer is 401 whatever else is in it."),
  q(9, "Test design", "The cart behaves differently depending on what happened before (empty, one line, ordered). Which technique fits best?", ["State transition testing", "Pairwise testing", "Equivalence partitioning", "Statement coverage"], "Model the states and events, cover every valid transition, then try invalid ones."),
  q(10, "Test design", "What does 100% branch coverage guarantee?", ["Every decision outcome ran at least once in the tests", "The code has no defects", "Every input value was tested", "Every test has an assertion"], "Coverage shows what ran, not whether the tests checked the right thing. It implies full statement coverage."),
  q(11, "Test design", "You have 45 minutes to explore the cart with unusual quantities. What makes this session accountable?", ["A written charter, notes as you go and a debrief", "Recording every click as a script", "Testing without any plan", "Running the full regression suite first"], "Charter, timebox, notes and debrief turn exploration into evidence and new test ideas."),
  q(12, "Playwright", "Which locator does Playwright's documentation recommend first?", ["getByRole with the accessible name", "A CSS selector copied from dev tools", "An XPath", "nth() on a list of elements"], "Role locators match what users and assistive technology see, and survive layout changes."),
  q(13, "Playwright", "Before a click, which check is NOT one of Playwright's actionability checks?", ["The page has finished all network requests", "The element is visible", "The element is enabled", "The element receives events"], "Playwright waits for the element to be visible, stable, receiving events, enabled and not inert; it doesn't wait for the whole network to go quiet."),
  q(14, "Playwright", "Why is expect(locator).toHaveText('12 products') more reliable than reading textContent() once?", ["The assertion retries until the text matches or the timeout passes", "It runs faster", "It skips the network", "textContent() is deprecated"], "Web-first assertions wait for the state you expect; a one-time read can catch the page while it still says Loading…."),
  q(15, "Playwright", "What is the main job of a page object?", ["Hold one page's locators and actions so tests read like the journey", "Hold all the assertions for a page", "Replace fixtures", "Store test data"], "Keep expect() in the tests; a changed label is then fixed in one place."),
  q(16, "Playwright", "How do you start every test already signed in without visiting the sign-in page each time?", ["A setup project signs in once and saves storageState for the other projects", "Add a sleep after page.goto", "Disable authentication in production", "Share one browser page across all tests"], "The saved state file holds cookies and storage; keep it out of Git."),
  q(17, "Playwright", "With trace: 'on-first-retry', when is a trace recorded?", ["When a test fails and is retried", "On every test run", "Never on CI", "Only when you run with --ui"], "Passing runs cost nothing; failures that get a retry come with full evidence."),
  q(18, "Playwright", "A test is marked with test.fail(true, 'BUG-1 …'). What happens once BUG-1 is fixed?", ["The test passes, Playwright reports it as unexpected, and you remove the annotation", "The test is skipped forever", "The test silently stays green", "Playwright deletes the test"], "Expected-to-fail markers keep a known bug visible and tell you when it has been fixed."),
  q(19, "Playwright", "A test failed on the first run and passed on a retry. How does Playwright report it?", ["Flaky", "Passed", "Failed", "Skipped"], "Flaky results need fixing; retries only keep the pipeline moving."),
  q(20, "Selenium", "What does Selenium Manager do?", ["Finds or downloads the driver (and, since 4.11, the browser) that matches your setup", "Runs tests in parallel on a grid", "Records tests from clicks", "Replaces WebDriver with a new protocol"], "It has shipped with Selenium since 4.6, so you no longer set driver paths by hand."),
  q(21, "Selenium", "What do the Selenium docs say about implicit and explicit waits?", ["Do not mix them: the combination gives unpredictable wait times", "Always use both together", "Implicit waits replace explicit ones", "Use time.sleep instead"], "Prefer explicit waits for specific conditions, and never mix the two."),
  q(22, "Selenium", "In Selenium 4, how do you configure a browser session?", ["With the browser's options class, such as EdgeOptions", "With DesiredCapabilities dictionaries", "With environment variables only", "With a Grid config file"], "DesiredCapabilities was the Selenium 3 way; Selenium 4 requires options classes."),
  q(23, "API testing", "The contract says a new order returns 201, and the API returns 200 with a correct body. What is this?", ["A defect: the success code breaks the contract", "Fine, because 200 also means success", "A performance problem", "A test data problem"], "Clients that branch on 201 treat it as unexpected. This is the practice app's BUG-2."),
  q(24, "API testing", "A JSON Schema with additionalProperties: false on the product object catches which problem?", ["A new internal field such as cost leaking into the response", "A slow response", "A wrong total", "An expired token"], "Schemas check shape: types, required fields and extras. Values like totals need their own assertions."),
  q(25, "API testing", "An order is sent twice with the same Idempotency-Key. What should the tests expect?", ["One order, and the second response carries the first order's id", "Two orders with different ids", "A 500 error", "A 404 for the second request"], "Idempotency keys make retried requests safe: a double click must not mean a double charge."),
  q(26, "API testing", "Ordering 6 Wall Clocks when 5 are in stock should return:", ["409 Conflict", "400 Bad Request", "404 Not Found", "200 OK with qty 5"], "The request is valid but clashes with current state; the practice app returns 409 with \"only 5 of p08 left\"."),
  q(27, "API testing", "A wrong password returns 401 with \"wrong email or password\". Why not say \"wrong password\"?", ["It doesn't reveal which email addresses have accounts", "It is shorter", "HTTP forbids it", "Because 401 has no body"], "Generic messages avoid telling an attacker which part was right. Test the message as part of the contract."),
  q(28, "API testing", "Which check belongs in an API test of data isolation?", ["Shopper B's order list never contains shopper A's orders", "The page loads in under a second", "The logo has alt text", "The token is longer than 10 characters"], "Object-level access checks are part of the functional contract, not only security testing."),
  q(29, "Unit tests and data", "A test double that returns canned answers so you can test how your code reacts is a:", ["Stub", "Mock", "Fake", "Dummy"], "A mock is asserted on (how it was called); a fake is a small working implementation; a dummy is never used."),
  q(30, "Unit tests and data", "Two tests pass alone but one fails when they run in the same suite. What is the most likely cause?", ["Shared state: one test depends on data the other changed", "The test runner is broken", "The assertions are too strict", "The machine is too fast"], "Give each test its own setup or reset state; don't fix it by forcing an order."),
  q(31, "Unit tests and data", "Where may real customer data appear in test fixtures and bug reports?", ["Nowhere, unless masked and approved; use synthetic data", "Anywhere inside the company", "In screenshots only", "In CI logs only"], "Use example.com addresses and made-up names; a screenshot in a tracker can be a data leak."),
  q(32, "CI and flaky tests", "A test reads the product count after waitForTimeout(500). On the practice app's flaky mode it fails for seeds 1, 4 and 7. What is the right fix?", ["Wait for the condition with a web-first assertion", "Increase the sleep to 1000 ms", "Add three retries", "Delete the seeds that fail"], "A longer sleep only moves the failure to slower machines; a retry hides it. Waiting for the expected text passes every seed."),
  q(33, "CI and flaky tests", "Why can retries on CI be dangerous if nobody tracks flaky results?", ["They hide intermittent bugs and let the flake rate grow unnoticed", "They make every test fail", "They are not supported on CI", "They delete traces"], "Use a small retry count with a flaky report that creates work items."),
  q(34, "CI and flaky tests", "A required status check's job was renamed in the workflow. What happens to pull requests?", ["They wait for the old check name, which never reports", "They merge automatically", "The rename is applied to the rule automatically", "The workflow stops running"], "Required checks are matched by name. Keep job names stable and unique."),
  q(35, "CI and flaky tests", "Why upload test reports with if: !cancelled() rather than only on success?", ["The report matters most when tests fail", "Artifacts are free only on failure", "Successful runs cannot upload", "It makes tests faster"], "The trace and report of a failing run are what people need to diagnose it without re-running."),
  q(36, "CI and flaky tests", "Which job belongs in the pull-request gate rather than a nightly run?", ["Unit and API tests plus a small UI smoke set", "A four-hour soak test", "Every browser on every OS", "A full visual review of all pages"], "Keep the PR gate fast and trusted; push slow suites to main or nightly."),
  q(37, "Performance and accessibility", "In k6, what makes a load test fail the CI step?", ["A failed threshold, which makes k6 exit with a non-zero code", "A failed check on its own", "Any response over 100 ms", "Running more than one VU"], "Checks are counted; thresholds are the pass/fail rules on the run."),
  q(38, "Performance and accessibility", "Why report p95 latency rather than only the average?", ["The average hides the slow tail that many users still feel", "p95 is always lower", "Averages are not allowed in k6", "p95 includes errors"], "Read latency together with the error rate: fast failures make latency look good."),
  q(39, "Performance and accessibility", "Your laptop k6 run shows p95 under 5 ms. What can you conclude about production?", ["Very little: same machine, toy data and tiny load", "Production will be just as fast", "Production will be exactly 10 times slower", "The service can handle any traffic"], "A laptop run proves the script and thresholds work; real numbers need a production-like environment."),
  q(40, "Performance and accessibility", "axe-core reports image-alt on the products page. What does that mean?", ["An image has no text alternative, so screen-reader users miss it", "An image failed to load", "The colour contrast is too low", "A button has no keyboard focus"], "Automated rules find a share of issues like this one; manual checks with a keyboard and screen reader find the rest."),
];

export const prepQaAutomationMock: PracticeSet = {
  slug: "prep-qa-automation-mock",
  title: "QA & Test Automation Interview Mock Test (Prep Workbook)",
  academy: "web-dev",
  technology: "rest-api-design",
  level: "Beginner",
  premiumLabel: true,
  lastVerified: "2026-12-29",
  sources: [
    { label: "Playwright docs: locators", url: "https://playwright.dev/docs/locators" },
    { label: "Playwright docs: auto-waiting (actionability)", url: "https://playwright.dev/docs/actionability" },
    { label: "Playwright docs: authentication", url: "https://playwright.dev/docs/auth" },
    { label: "Playwright docs: retries", url: "https://playwright.dev/docs/test-retries" },
    { label: "Selenium docs: Selenium Manager", url: "https://www.selenium.dev/documentation/selenium_manager/" },
    { label: "Selenium docs: waiting strategies", url: "https://www.selenium.dev/documentation/webdriver/waits/" },
    { label: "Selenium docs: browser options", url: "https://www.selenium.dev/documentation/webdriver/drivers/options/" },
    { label: "GitHub Docs: about protected branches", url: "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches" },
    { label: "Grafana k6 docs: thresholds", url: "https://grafana.com/docs/k6/latest/using-k6/thresholds/" },
    { label: "GitHub: dequelabs/axe-core", url: "https://github.com/dequelabs/axe-core" },
  ],
  questions: balanceAnswerPositions(RAW, "prep-qa-automation-mock"),
};
