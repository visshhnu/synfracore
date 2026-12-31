import assert from "node:assert/strict";
const parse = (s) => s.length;
try { assert.throws(() => parse("{bad"), Error); } catch (e) { console.log(e.message); }
