// QA & Test Automation workbook: test data and environments.
import type { PrepSection } from "../types";
import { buildTask, note, pyTask, qa } from "./sources";

export const testData: PrepSection = {
  slug: "test-data",
  title: "Test data and environments",
  intro: "Most flaky and \"works on my machine\" failures are really data or environment problems. These items cover where test data comes from, how each test gets a clean start, and how environments and secrets are kept apart.",
  items: [
    note("dt01", { level: "Basic", title: "Where test data comes from", tags: ["data", "strategy"],
      body: [
        { table: { columns: ["Approach", "Good for", "Watch out for"], rows: [
          ["Static fixtures (JSON, CSV files)", "Small, stable reference data; readable tests", "Going stale as the schema changes"],
          ["Factories / builders in code", "Valid objects by default, overriding only what the test is about (dt03)", "Hiding important values inside defaults"],
          ["Created through the API before the test", "Realistic state, fast compared with clicking through the UI", "Cleaning it up; parallel tests colliding"],
          ["Generated (random, property-based)", "Finding inputs nobody thought of", "Reproducing a failure: log the seed"],
          ["Copies of production data", "Realistic volume and variety", "Personal data: mask or synthesise it; often not allowed at all"],
        ] } },
        { md: "Most suites mix them: reference data as fixtures, each test's own data from a factory or the API, and a reset or unique ids so tests don't depend on each other." },
      ] }),
    qa("dt02", { level: "Basic", title: "Synthetic data and privacy", tags: ["data", "privacy"],
      answer: "Never put real customers' names, emails, phone numbers, card numbers or health data into test code, fixtures, screenshots or bug reports. Use **synthetic data**: made-up names, addresses at `example.com` (a domain reserved for examples), clearly fake card test numbers that the payment provider publishes for testing, ids that look nothing like real ones. Libraries such as Faker generate realistic-looking values; seed them so a failure can be reproduced.\n\nIf you must test with a copy of production, it needs masking and approval first, and it must not leave the controlled environment. A screenshot in a public bug tracker is a data leak too." }),
    pyTask("dt03", { level: "Intermediate", title: "pytest fixtures and a data factory", tags: ["data", "pytest", "fixtures"],
      task: "Write an autouse fixture that resets the app, a `shopper` fixture with a signed-in client, and a `make_order` factory with a valid default order. Use them in three tests that each state only what matters to them." }),
    buildTask("dt04", { level: "Intermediate", title: "Test isolation: each test starts clean", tags: ["data", "isolation"],
      task: "Prove the reset hook isolates tests: one test buys 3 of the 8 Desk Lamps; the next test must still see 8 and no orders, whatever order they run in.",
      after: [{ md: "Delete the reset and run the second test after the first: it fails, because it depends on what the first one did. That is an **order-dependent** test, one of the commonest causes of flakiness when suites are run in parallel or shuffled ([Flaky tests](/prep/qa-automation/flaky-tests) fl09)." }] }),
    qa("dt05", { level: "Basic", title: "Environments: local, test, staging, production", tags: ["environments"],
      answer: "- **Local:** your laptop; fastest feedback; the practice app runs here.\n- **CI:** a fresh, short-lived machine per run; the same commands as local.\n- **Test / QA / dev:** shared, deployed environments for integration and exploratory testing.\n- **Staging (pre-production):** as close to production as you can afford: same configuration, versions and infrastructure, synthetic data.\n- **Production:** real users. Only read-only smoke checks and monitoring run here, by agreement.\n\nThe value of staging is its **parity** with production. Every difference (a different database version, a missing cache, a feature flag set differently) is a place where \"passed in staging\" stops meaning anything." }),
    qa("dt06", { level: "Basic", title: "Configuration and secrets in test code", tags: ["environments", "secrets"],
      answer: "One suite should run against any environment by changing configuration, not code: the base URL from an environment variable (`BASE_URL`, which every task here reads), browser and worker counts from the config, accounts from a secrets store.\n\n- Test accounts' passwords and API keys come from environment variables or the CI's secret store, **never** committed to the repository (the practice app's passwords are fake and only work on your laptop).\n- Add `.env` files and saved sign-in state (`playwright/.auth/`) to `.gitignore`.\n- Never print secrets in logs or test names; CI systems mask known secrets, but only the ones they know about." }),
    qa("dt07", { level: "Intermediate", title: "Seeding, cleanup and test-only hooks", tags: ["data", "hooks"],
      answer: "Set up data through the fastest reliable route: the API or a seed script, not by clicking through the UI (keep one UI test for the journey itself). Clean up after yourself, or better, make cleanup unnecessary: reset an isolated environment, or create data with unique ids so leftovers don't matter.\n\nThe practice app has `POST /api/test/reset`, a **test-only hook**. Hooks like this make tests fast and isolated, and they are dangerous: a reset endpoint reachable in production is a data-loss incident waiting to happen. Build them only into test builds or behind configuration that production cannot turn on, and have a test that proves the hook is absent in production builds." }),
    qa("dt08", { level: "Intermediate", title: "Data for parallel tests", tags: ["data", "parallel"],
      answer: "When tests run at the same time against one environment, shared data is the problem: two tests buying the last Wall Clock, two tests editing the same account. Options, from simplest:\n\n1. **Unique data per test:** create the product or user the test needs, with a unique id.\n2. **One account per worker:** Playwright exposes the worker index (`testInfo.workerIndex`) to pick `shopper-0`, `shopper-1`…\n3. **Read-only tests share; writing tests don't:** keep a shared catalogue read-only.\n4. **Separate environments or databases per run** when the setup is cheap.\n\nA global reset like the practice app's is fine with one worker; with several workers, one test's reset wipes another test's data mid-run, which is why the browser tasks here ran with one worker." }),
    qa("dt09", { level: "Intermediate", title: "Throwaway dependencies: Testcontainers and local emulators", tags: ["environments", "containers"],
      answer: "Integration tests often need a real database, queue or cache. **Testcontainers** (libraries for Java, .NET, Node, Python, Go and more) starts a fresh container for the test and removes it afterwards, so every run gets a clean, real dependency instead of a shared one or a mock. Local emulators (for example LocalStack for AWS services) do the same for cloud APIs.\n\nThese need Docker or a compatible runtime, which this workbook deliberately doesn't use: the practice app keeps its data in memory instead. Know the pattern and why teams use it; the [DevOps workbook](/prep/devops) covers Docker itself." }),
    qa("dt10", { level: "Intermediate", title: "Feature flags and testing", tags: ["environments", "feature-flags"],
      answer: "A **feature flag** turns code paths on or off without a deploy. For testers that means more combinations: the old checkout and the new one both exist in production for a while.\n\n- Test both states of every flag that is live, at least for the main journeys.\n- Let tests set flags explicitly (per test or per environment), never depend on whatever the shared environment happens to have.\n- Remove dead flags, and their tests, once a rollout is complete; old flags multiply the paths nobody tests.\n\nThe practice app's `?flaky=1` is a tiny test-only flag of this kind." }),
  ],
};
