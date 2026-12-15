// SynfraCore E1 — shared helpers for the backup kit (no dependencies, Node only).
// Used by the scripts in scripts/backup/ and unit-tested by scripts/test-backup.mjs.

import { createHash, createHmac, randomBytes } from "node:crypto";
import { createReadStream, readdirSync, statSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

export const MANIFEST_VERSION = 1;
const SKIP_IN_MANIFEST = new Set(["manifest.json", "SHA256SUMS"]);

export function sha256File(path) {
  return new Promise((resolve, reject) => {
    const h = createHash("sha256");
    createReadStream(path).on("data", (d) => h.update(d)).on("error", reject).on("end", () => resolve(h.digest("hex")));
  });
}

// Every file under dir, as forward-slash paths relative to dir, sorted.
export function walkFiles(dir) {
  const out = [];
  const rec = (d) => {
    for (const ent of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, ent.name);
      if (ent.isDirectory()) rec(p);
      else if (ent.isFile()) out.push(relative(dir, p).split(sep).join("/"));
    }
  };
  rec(dir);
  return out.sort();
}

// The npm cache holds tens of thousands of content-addressed files that
// npm already verifies itself (integrity hashes from package-lock.json),
// so it is listed in the manifest as one summary entry instead of one
// entry per file.
export function isNpmCacheFile(rel) {
  return rel.startsWith("deps/npm-cache/");
}

export async function buildFileList(kitDir) {
  const files = [];
  let cacheCount = 0;
  let cacheBytes = 0;
  for (const rel of walkFiles(kitDir)) {
    if (SKIP_IN_MANIFEST.has(rel)) continue;
    const size = statSync(join(kitDir, rel)).size;
    if (isNpmCacheFile(rel)) {
      cacheCount++;
      cacheBytes += size;
      continue;
    }
    files.push({ path: rel, bytes: size, sha256: await sha256File(join(kitDir, rel)) });
  }
  return { files, npmCache: { files: cacheCount, bytes: cacheBytes } };
}

export async function buildManifest(kitDir, meta) {
  const { files, npmCache } = await buildFileList(kitDir);
  return { manifestVersion: MANIFEST_VERSION, ...meta, npmCache, files };
}

// SHA256SUMS in `sha256sum -c` format, so a restore can check the kit with
// coreutils alone before Node is even installed.
export function sha256sumsText(manifest) {
  return manifest.files.map((f) => `${f.sha256}  ${f.path}`).join("\n") + "\n";
}

export async function verifyManifest(kitDir, manifest) {
  const problems = [];
  const listed = new Set();
  for (const f of manifest.files) {
    listed.add(f.path);
    let actual;
    try {
      actual = await sha256File(join(kitDir, f.path));
    } catch {
      problems.push(`missing: ${f.path}`);
      continue;
    }
    if (actual !== f.sha256) problems.push(`checksum mismatch: ${f.path}`);
  }
  let cacheCount = 0;
  for (const rel of walkFiles(kitDir)) {
    if (SKIP_IN_MANIFEST.has(rel)) continue;
    if (isNpmCacheFile(rel)) {
      cacheCount++;
      continue;
    }
    if (!listed.has(rel)) problems.push(`not in manifest: ${rel}`);
  }
  if (manifest.npmCache && cacheCount !== manifest.npmCache.files) {
    problems.push(`npm cache file count ${cacheCount} != manifest ${manifest.npmCache.files}`);
  }
  return problems;
}

// RFC 4180 CSV: quoted fields, doubled quotes, newlines inside quotes.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== "" || row.length) {
    row.push(field);
    if (row.some((v) => v !== "")) rows.push(row);
  }
  return rows;
}

// Data rows (header excluded).
export function countCsvRows(text) {
  const rows = parseCsv(text.replace(/^﻿/, ""));
  return Math.max(0, rows.length - 1);
}

// Clerk's export column names are matched loosely (needs verification
// against a real export): an id column and an e-mail column.
export function clerkIdEmailPairs(text) {
  const rows = parseCsv(text.replace(/^﻿/, ""));
  if (!rows.length) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const idIdx = header.findIndex((h) => h === "id" || h === "user_id" || h === "userid");
  const emailIdx = header.findIndex((h) =>
    ["primary_email_address", "email_address", "email", "primary_email", "email_addresses"].includes(h)
  );
  if (idIdx < 0 || emailIdx < 0) {
    throw new Error(`CSV header has no recognisable id/e-mail columns: ${rows[0].join(", ")}`);
  }
  return rows.slice(1).map((r) => ({ id: r[idIdx].trim(), email: (r[emailIdx] ?? "").split(/[,;]/)[0].trim() }));
}

// Compare backup-time and restore-time row counts table by table.
export function compareCounts(expected, actual) {
  const problems = [];
  for (const [table, n] of Object.entries(expected)) {
    if (!(table in actual)) problems.push(`table missing after restore: ${table}`);
    else if (Number(actual[table]) !== Number(n)) problems.push(`${table}: expected ${n} rows, found ${actual[table]}`);
  }
  // Tables that exist only after restore (e.g. kv_store created by the
  // restore itself) are reported but are not failures.
  const extra = Object.keys(actual).filter((t) => !(t in expected));
  return { ok: problems.length === 0, problems, extra };
}

// Variable NAMES from .env.example ("NAME=" lines, commented or not).
// Values are never read.
export function envNamesFrom(exampleText) {
  const names = [];
  for (const line of exampleText.split(/\r?\n/)) {
    const m = line.match(/^\s*#?\s*([A-Z][A-Z0-9_]*)=/);
    if (m && !names.includes(m[1])) names.push(m[1]);
  }
  return names;
}

export function secretsTemplate(names) {
  return (
    "# SynfraCore secrets template — NAMES ONLY. Fill the values from the password manager.\n" +
    "# Never put real values in this file inside the repo or an unencrypted folder.\n" +
    names.map((n) => `${n}=`).join("\n") +
    "\n"
  );
}

const b64url = (buf) => Buffer.from(buf).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");

// HS256 JWT, for the LOCAL PostgREST only (offline / self-hosted).
export function signJwtHS256(payload, secret) {
  const head = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64url(JSON.stringify(payload));
  const sig = b64url(createHmac("sha256", secret).update(`${head}.${body}`).digest());
  return `${head}.${body}.${sig}`;
}

export function randomSecret(bytes = 32) {
  return randomBytes(bytes).toString("hex");
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}
