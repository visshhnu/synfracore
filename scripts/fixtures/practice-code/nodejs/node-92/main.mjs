import { readFileSync } from "node:fs";
try { readFileSync(new URL("data.txt", import.meta.url)); console.log("read"); } catch (e) { console.log(e.code); }
