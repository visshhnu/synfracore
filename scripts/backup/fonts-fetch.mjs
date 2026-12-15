#!/usr/bin/env node
// SynfraCore E1 — save the Google Fonts the build needs, for OFFLINE builds.
//
//   node scripts/backup/fonts-fetch.mjs <outDir>
//
// next/font/google downloads font CSS + woff2 files from Google at BUILD
// time (production does this on the online build machine; the result is
// self-hosted, so visitors never contact Google). With no internet the
// build fails. This saves, for every URL in scripts/backup/google-fonts.json,
// the CSS (fetched with the same browser User-Agent Next.js sends, so the
// files are woff2) and every font file it references:
//   <outDir>/fonts.json        { "<css url>": { css, files: { "<file url>": "<local name>" } } }
//   <outDir>/files/<sha256>.woff2
// scripts/portable/font-mocks.mjs turns this into Next's
// NEXT_FONT_GOOGLE_MOCKED_RESPONSES file at build time.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Same User-Agent as node_modules/next/dist/compiled/@next/font/dist/google/fetch-resource.js
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36";

const out = process.argv[2];
if (!out) {
  console.error("usage: fonts-fetch.mjs <outDir>");
  process.exit(2);
}
const here = dirname(fileURLToPath(import.meta.url));
const { fonts } = JSON.parse(readFileSync(join(here, "google-fonts.json"), "utf8"));
mkdirSync(join(out, "files"), { recursive: true });

const get = async (url) => {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res;
};

const result = {};
let fileCount = 0;
for (const f of fonts) {
  const css = await (await get(f.url)).text();
  const files = {};
  for (const m of css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)) {
    const fileUrl = m[1];
    if (files[fileUrl]) continue;
    const buf = Buffer.from(await (await get(fileUrl)).arrayBuffer());
    const name = `${createHash("sha256").update(fileUrl).digest("hex").slice(0, 32)}.woff2`;
    writeFileSync(join(out, "files", name), buf);
    files[fileUrl] = name;
    fileCount++;
  }
  if (!Object.keys(files).length) throw new Error(`no font files found in the CSS for ${f.family}`);
  result[f.url] = { family: f.family, css, files };
}
writeFileSync(join(out, "fonts.json"), JSON.stringify(result, null, 2) + "\n");
console.log(`fonts: ${fonts.length} Google font(s), ${fileCount} files saved`);
