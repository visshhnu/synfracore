import assert from "node:assert"; assert.deepEqual({ id: 1 }, { id: "1" }); console.log("loose ok"); try { assert.deepStrictEqual({ id: 1 }, { id: "1" }); } catch (e) { console.log(e.code); }
