// SynfraCore E1 — minimal KEY=VALUE env-file reader (no dependency).
// Blank lines and # comments are ignored; surrounding quotes are removed.
import { readFileSync } from "node:fs";

export function parseEnvText(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out[m[1]] = v;
  }
  return out;
}

export function loadEnvFile(path) {
  return parseEnvText(readFileSync(path, "utf8"));
}
