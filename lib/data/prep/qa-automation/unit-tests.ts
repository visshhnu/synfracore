// QA & Test Automation workbook: unit and component tests.
import type { PrepSection } from "../types";
import { buildTask, checked, docTask, glossary, onceTask, qa, S } from "./sources";

export const unitTests: PrepSection = {
  slug: "unit-tests",
  title: "Unit and component tests",
  intro: "The bottom of the pyramid: fast tests of one function or component. The practice app keeps its rules in `pricing.mjs`, pure functions with no server or browser, so they can be unit-tested in milliseconds.",
  items: [
    qa("ut01", { level: "Basic", title: "What makes a good unit test", tags: ["unit", "basics"],
      answer: "Structure each test as **Arrange, Act, Assert**: set up inputs, call one thing, check one behaviour. Good unit tests are **FIRST**: Fast (milliseconds), Isolated (no shared state, no network, no order dependence), Repeatable (same result every run), Self-validating (pass or fail, no reading logs) and Timely (written with the code).\n\nName tests after the behaviour (`orderTotal of an empty order is 0`), not the method. Test through the public interface; a test that breaks whenever the code is refactored without a behaviour change is testing the wrong thing.",
      mistake: ["One giant test that checks ten things.", "When it fails you know little. Split by behaviour; table-driven tests (ut04) keep that cheap."] }),
    buildTask("ut02", { level: "Basic", title: "Unit tests with node:test, no framework at all", tags: ["unit", "node-test"],
      task: "Test `lineTotal`, `orderTotal` (including an empty order) and `countLabel` (singular and plural) from `pricing.mjs` using only Node.js's built-in test runner." }),
    glossary("ut03", { level: "Intermediate", title: "Test doubles: dummy, stub, spy, mock, fake", tags: ["unit", "doubles"],
      terms: [
        { term: "Dummy", meaning: "Passed in only to fill a parameter; never used." },
        { term: "Stub", meaning: "Returns canned answers, so you can test what your code does with them (\"the API says out of stock\")." },
        { term: "Spy", meaning: "Wraps a real or stub function and records how it was called." },
        { term: "Mock", meaning: "A double with expectations about how it is called: you assert on the calls (\"called once with p05 and 2\")." },
        { term: "Fake", meaning: "A small working implementation, such as an in-memory store instead of a database." },
        { term: "Over-mocking", meaning: "Doubling so much that the test only checks the mocks; prefer fakes or real objects where cheap." },
      ] }),
    onceTask("ut04", { level: "Basic", title: "Vitest: table tests with it.each, and a known bug with it.fails", tags: ["unit", "vitest"],
      task: "Rewrite the quantity tests with Vitest's `it.each`, mark the BUG-1 case with `it.fails`, and add an `orderTotal` check." }),
    qa("ut05", { level: "Intermediate", title: "Vitest or Jest?", tags: ["unit", "tools"], volatile: true, sources: [S.vitest, S.vitestMigration, S.jest, S.jest30],
      v: checked("Read on 2026-12-29: the Vitest guide (5.1.2 on npm; \"requires Vite >=v6.4.0 and Node >=v22.12.0\") and migration guide (v5: clearMocks on by default, vi.mock outside the top level throws, test.sequential removed, unawaited resolves/rejects fail, expect.poll rejects on timeout); Jest getting started (30.5 on npm) and the Jest 30 upgrade guide (Node 18 minimum; alias matchers such as toBeCalled and toThrowError removed; --testPathPattern renamed --testPathPatterns)."),
      answer: "Both run JavaScript and TypeScript unit tests with a familiar `describe`/`it`/`expect` API.\n\n- **Vitest** builds on Vite: native ES modules and TypeScript, fast watch mode, Jest-compatible API. Version 5 (read 29 December 2026) needs Node.js 22.12 or newer and Vite 6.4 or newer, and changed some defaults (mocks are cleared between tests by default; `vi.mock` must be at the top level).\n- **Jest** is older and very widely used, especially with React projects set up years ago. Jest 30 removed the alias matchers (`toBeCalled` → `toHaveBeenCalled`, `toThrowError` → `toThrow`) and renamed `--testPathPattern` to `--testPathPatterns`.\n\nIn a new Vite or ESM project pick Vitest; in an existing Jest project, stay unless there is a real problem. ut07 shows the same test in Jest." }),
    onceTask("ut06", { level: "Intermediate", title: "Stub, mock and fake around checkout code", tags: ["unit", "vitest", "doubles"],
      task: "For a small `checkout(api, productId, qty)` function, write four tests: a stub for the API's answer, a mock to check how the API is called, a check that an invalid quantity never reaches the API, and a fake for a longer flow." }),
    docTask("ut07", { level: "Basic", title: "The same quantity tests in Jest", tags: ["unit", "jest"], volatile: true, sources: [S.jest, S.jest30],
      task: "Write ut04's table test in Jest, for a team that already uses it.",
      codeLabel: "pricing.test.js (Jest)", lang: "javascript",
      code: "// npm install --save-dev jest, then npx jest\n// pricing.mjs is an ES module: run Jest with ESM support or use a CommonJS copy.\nimport { validateQty, orderTotal } from './pricing.mjs';\n\ndescribe('validateQty', () => {\n  test.each([\n    [1, true],\n    [10, true],\n    [0, false],\n    [2.5, false],\n  ])('validateQty(%p) is %p', (qty, ok) => {\n    expect(validateQty(qty)).toBe(ok);\n  });\n\n  // BUG-1: keep it visible. test.failing passes while the assertion fails.\n  test.failing('rejects 11 (BUG-1)', () => {\n    expect(validateQty(11)).toBe(false);\n  });\n});\n\ntest('orderTotal adds the lines', () => {\n  expect(orderTotal([{ price: 299, qty: 2 }, { price: 80, qty: 1 }])).toBe(678);\n});",
      expected: "Four table cases pass, the BUG-1 case is reported as a failing test that is expected to fail, and orderTotal passes. In Jest 30 use `toHaveBeenCalled` and `toThrow`, not the removed aliases, if you add mocks.",
      needs: "Jest 30 (not installed for this workbook; Vitest ran instead)", docs: "the Jest getting-started page and the Jest 30 upgrade guide",
      after: [{ md: "`test.failing` and running ES modules in Jest were not checked against the docs on that date: confirm both on jestjs.io before relying on them (needs verification)." }] }),
    qa("ut08", { level: "Intermediate", title: "Component tests and code coverage", tags: ["unit", "component", "coverage"],
      answer: "A **component test** renders one UI component (a product card, a cart line) on its own and checks what a user would see and do: React Testing Library in a simulated DOM, or a real browser with Playwright's component testing. Query by role and label, as in pw04, so the tests survive refactors.\n\n**Coverage** tools (V8 or Istanbul through Vitest or Jest) report which lines and branches ran. Use them to find untested areas, set a sensible floor for new code in CI (ci11), and never chase 100%: a test written only to touch a line, with no meaningful assertion, adds cost and no safety." }),
  ],
};
