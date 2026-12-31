import { spawnSync } from "node:child_process";
const r = spawnSync(process.execPath, ["--test", "--test-reporter=dot", "math.test.mjs"], { cwd: import.meta.dirname });
console.log("exit status", r.status);
