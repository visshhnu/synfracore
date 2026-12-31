import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
process.chdir(tmpdir());
try { await readFile("data.txt", "utf8"); } catch (e) { console.log(e.code); }
console.log(await readFile(new URL("data.txt", import.meta.url), "utf8"));
