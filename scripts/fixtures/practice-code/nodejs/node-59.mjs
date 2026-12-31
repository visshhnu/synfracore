import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "prac-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
import { mkdir } from "node:fs/promises";
try { await mkdir(dir); } catch (e) { console.log(e.code); }
await mkdir(dir, { recursive: true });
console.log("recursive ok");
