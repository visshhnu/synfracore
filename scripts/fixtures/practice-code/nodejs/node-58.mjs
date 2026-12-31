import { readFile } from "node:fs/promises"; try { await readFile("missing.json", "utf8"); } catch (e) { console.log(e.code); }
