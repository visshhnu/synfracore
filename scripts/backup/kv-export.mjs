#!/usr/bin/env node
// SynfraCore E1 — export every BLOG_KV key and value to JSON.
//
//   node scripts/backup/kv-export.mjs <out.json> [--local --persist-to DIR]
//
// Default is the real namespace (--remote): the owner must be logged in to
// wrangler (`npx wrangler login`). --local reads a Miniflare store instead
// (used by the restore drill). Uses `wrangler kv bulk get` in batches of
// 100 and falls back to one `wrangler kv key get` per key if bulk get is
// unavailable. Values are written only to <out.json>, never printed.
//
// Output: { namespaceId, exportedAt, keyCount, keys: [{ name, expiration?, value }] }

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const NAMESPACE_ID = "57d60b769fbe4ae6be430d9dc4975f00"; // wrangler.jsonc → kv_namespaces BLOG_KV

const args = process.argv.slice(2);
const outPath = args[0];
if (!outPath) {
  console.error("usage: kv-export.mjs <out.json> [--local --persist-to DIR]");
  process.exit(2);
}
const local = args.includes("--local");
const persistIdx = args.indexOf("--persist-to");
const where = local
  ? ["--local", ...(persistIdx > 0 ? ["--persist-to", args[persistIdx + 1]] : [])]
  : ["--remote"];

function wrangler(argv) {
  const r = spawnSync("npx", ["--no-install", "wrangler", ...argv], {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 512,
    shell: process.platform === "win32",
  });
  if (r.status !== 0) throw new Error(`wrangler ${argv.slice(0, 3).join(" ")} failed: ${(r.stderr || "").split("\n").slice(-5).join(" ")}`);
  return r.stdout;
}

function firstJson(text) {
  const start = text.search(/[[{]/);
  if (start < 0) throw new Error("no JSON in wrangler output");
  return JSON.parse(text.slice(start));
}

const listed = firstJson(wrangler(["kv", "key", "list", "--namespace-id", NAMESPACE_ID, ...where]));
const names = listed.map((k) => k.name);
const meta = new Map(listed.map((k) => [k.name, k]));
const values = new Map();

const tmp = mkdtempSync(join(tmpdir(), "synfra-kv-"));
try {
  let bulkWorks = true;
  for (let i = 0; i < names.length && bulkWorks; i += 100) {
    const batch = names.slice(i, i + 100);
    const f = join(tmp, "keys.json");
    writeFileSync(f, JSON.stringify(batch));
    try {
      const got = firstJson(wrangler(["kv", "bulk", "get", f, "--namespace-id", NAMESPACE_ID, ...where]));
      for (const k of batch) {
        const v = got[k];
        if (v === undefined || v === null) continue;
        values.set(k, typeof v === "string" ? v : typeof v.value === "string" ? v.value : JSON.stringify(v));
      }
    } catch {
      bulkWorks = false;
    }
  }
  if (!bulkWorks) {
    console.log("kv: bulk get unavailable, reading keys one by one");
    for (const k of names) {
      if (values.has(k)) continue;
      values.set(k, wrangler(["kv", "key", "get", k, "--namespace-id", NAMESPACE_ID, "--text", ...where]));
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

const keys = names.map((name) => ({
  name,
  ...(meta.get(name)?.expiration ? { expiration: meta.get(name).expiration } : {}),
  value: values.get(name) ?? null,
}));
const missing = keys.filter((k) => k.value === null).length;
writeFileSync(
  outPath,
  JSON.stringify({ namespaceId: NAMESPACE_ID, source: local ? "local" : "remote", exportedAt: new Date().toISOString(), keyCount: keys.length, keys }, null, 2) + "\n",
  { mode: 0o600 }
);
console.log(`kv: ${keys.length} keys exported${missing ? `, ${missing} without a value (expired while exporting)` : ""}`);
if (readFileSync(outPath, "utf8").length === 0) process.exit(1);
