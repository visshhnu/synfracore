import { readFile } from "node:fs"; readFile(import.meta.filename, () => { setTimeout(() => console.log("timeout"), 0); setImmediate(() => console.log("immediate")); });
