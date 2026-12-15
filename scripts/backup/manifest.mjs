#!/usr/bin/env node
// SynfraCore E1 — write or verify a backup kit's manifest.json + SHA256SUMS.
//
//   node scripts/backup/manifest.mjs create <kitDir> <meta.json>
//   node scripts/backup/manifest.mjs verify <kitDir>
//
// meta.json holds what the backup script collected (date, main hash,
// row counts, KV key count, Clerk CSV rows, Node/npm versions).

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildManifest, sha256sumsText, verifyManifest, readJson } from "./lib.mjs";

const [cmd, kitDir, metaPath] = process.argv.slice(2);

if (cmd === "create" && kitDir && metaPath) {
  const manifest = await buildManifest(kitDir, readJson(metaPath));
  writeFileSync(join(kitDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  writeFileSync(join(kitDir, "SHA256SUMS"), sha256sumsText(manifest));
  console.log(`manifest: ${manifest.files.length} files checksummed, npm cache ${manifest.npmCache.files} files`);
} else if (cmd === "verify" && kitDir) {
  const manifest = readJson(join(kitDir, "manifest.json"));
  const problems = await verifyManifest(kitDir, manifest);
  if (problems.length) {
    console.error(`manifest: ${problems.length} problem(s)`);
    for (const p of problems.slice(0, 50)) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`manifest: OK — ${manifest.files.length} files match their SHA-256, npm cache ${manifest.npmCache.files} files`);
} else {
  console.error("usage: manifest.mjs create <kitDir> <meta.json> | verify <kitDir>");
  process.exit(2);
}
