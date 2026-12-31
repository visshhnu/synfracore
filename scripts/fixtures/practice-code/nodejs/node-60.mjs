import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "prac-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
import { writeFile, readFile } from "node:fs/promises";
const lock = join(dir, "app.lock");
await writeFile(lock, "111", { flag: "wx" });
try { await writeFile(lock, "222", { flag: "wx" }); } catch (e) { console.log(e.code); }
console.log(await readFile(lock, "utf8"));
