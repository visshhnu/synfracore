// SynfraCore E1 — let an OFFLINE build use the Google Fonts saved in the kit.
//
// next/font/google reads NEXT_FONT_GOOGLE_MOCKED_RESPONSES: a CommonJS file
// mapping each Google Fonts CSS URL to its CSS text; inside that CSS, any
// font URL starting with "/" is read from disk instead of downloaded
// (node_modules/next/dist/compiled/@next/font/dist/google/fetch-font-file.js;
// Turbopack honours the same variable). Next documents it as a test hook,
// so this is used ONLY for offline builds (never Cloudflare), with the
// Next version pinned in package.json; the restore drill re-checks it.
//
// writeFontMocks(cacheDir, tmpDir) → path of the generated mock file.

import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

export function writeFontMocks(cacheDir, tmpDir) {
  const saved = JSON.parse(readFileSync(join(cacheDir, "fonts.json"), "utf8"));
  const mocks = {};
  for (const [cssUrl, entry] of Object.entries(saved)) {
    let css = entry.css;
    for (const [remote, local] of Object.entries(entry.files)) {
      css = css.split(remote).join(resolve(cacheDir, "files", local).replace(/\\/g, "/"));
    }
    mocks[cssUrl] = css;
  }
  const file = join(tmpDir, "next-font-google-mocks.cjs");
  writeFileSync(file, `module.exports = ${JSON.stringify(mocks, null, 2)};\n`);
  return file;
}
