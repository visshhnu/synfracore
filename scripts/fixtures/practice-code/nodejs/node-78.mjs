import assert from "node:assert/strict"; try { assert.equal(1, "1"); } catch (e) { console.log(e.name, e.code); }
