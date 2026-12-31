import { test } from "node:test";
import assert from "node:assert/strict";
test("adds", () => assert.equal(1 + 1, 2));
test("bug", () => assert.equal(0.1 + 0.2, 0.3));
