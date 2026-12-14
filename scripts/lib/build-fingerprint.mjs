// Route-cache stability (2026-12-14): the client fingerprint of a finished
// build, and the rules for reusing an earlier build ID.
//
// Why: Next writes the build ID into every prerendered page (the RSC "b"
// field, in the HTML, the RSC payload and every segment file). The browser
// router compares it with the ID it loaded with and does a full reload on a
// mismatch — Next's version-skew guard. So the field cannot be stripped or
// normalised. But when a code change leaves the client output byte-identical
// (same JS/CSS files, same server actions), an open tab's JavaScript already
// matches the new build exactly, which is the same situation as a
// content-only deploy. In that one case the build may reuse the earlier ID,
// and unchanged pages stay byte-identical (no re-upload).
//
// Used by scripts/check-build-id.mjs (which also prints when an earlier ID
// can be reused).

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const walk = (d, rel = "") =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name), `${rel}${e.name}/`) : [`${rel}${e.name}`]));

/**
 * Returns { fingerprint, contentFingerprint, files }.
 *  - fingerprint: names under .next/static (content-hashed) + the server-action
 *    manifest. Unchanged from the 2026-12-13 guard, so existing ledgers still match.
 *  - contentFingerprint: the same, plus every file's bytes. Required for reuse.
 * The build's own .next/static/<id>/ folder is left out of both.
 */
export function clientFingerprint(root, builtId) {
  const staticDir = join(root, ".next/static");
  const names = existsSync(staticDir) ? walk(staticDir).filter((n) => !n.startsWith(`${builtId}/`)).sort() : [];
  const fp = createHash("sha256").update(names.join("\n"));
  const cfp = createHash("sha256").update("content-v1\n");
  for (const n of names) cfp.update(n).update("\0").update(createHash("sha256").update(readFileSync(join(staticDir, n))).digest("hex")).update("\n");
  const sam = join(root, ".next/server/server-reference-manifest.json");
  if (existsSync(sam)) {
    const buf = readFileSync(sam);
    fp.update(buf);
    cfp.update("sam\0").update(buf);
  }
  return { fingerprint: fp.digest("hex").slice(0, 32), contentFingerprint: cfp.digest("hex").slice(0, 32), files: names.length };
}

/** A ledger entry is reusable only if BOTH fingerprints were recorded and match. */
export function entryMatches(entry, fp) {
  return Boolean(entry && entry.contentFingerprint && entry.fingerprint === fp.fingerprint && entry.contentFingerprint === fp.contentFingerprint);
}

/**
 * The earlier build ID whose client output is identical to `fp`, or null.
 * `exclude` is the build's own (provisional) ID. Picks the most recently
 * built match, which is normally the one that was deployed.
 */
export function findReusableId(ledger, fp, exclude) {
  const hits = Object.entries(ledger ?? {})
    .filter(([id, e]) => id !== exclude && entryMatches(e, fp))
    .sort(([, a], [, b]) => String(b.lastBuilt ?? b.at ?? "").localeCompare(String(a.lastBuilt ?? a.at ?? "")));
  return hits.length ? hits[0][0] : null;
}

/**
 * Checks a build against the ledger. Returns a list of errors (empty = ok).
 *  - normal build: a known ID must have the same names fingerprint (and the
 *    same content fingerprint, when one was recorded);
 *  - reuse build (reuse = true): the ID must already be in the ledger with
 *    both fingerprints recorded, and both must match exactly.
 */
export function ledgerErrors(ledger, id, fp, reuse) {
  const seen = ledger?.[id];
  if (reuse) {
    if (!seen) return [`BUILD_ID_REUSE=${id} is not in the build-ID ledger — only an ID this machine built before can be reused`];
    if (!seen.contentFingerprint) return [`BUILD_ID_REUSE=${id}: the ledger has no content fingerprint for it (built before 2026-12-14) — cannot prove the client output is identical; build normally`];
    if (!entryMatches(seen, fp)) return [`BUILD_ID_REUSE=${id}: the client output differs from the earlier build with this ID — reuse would serve new pages to old tabs without a reload; build normally`];
    return [];
  }
  if (!seen) return [];
  if (seen.fingerprint !== fp.fingerprint || (seen.contentFingerprint && seen.contentFingerprint !== fp.contentFingerprint))
    return [
      `build ID ${id} was built before (${seen.at}) with different client chunks or server actions — an input the hash does not cover changed. ` +
        "Set BUILD_ID_SALT to any new value and rebuild, then add the missed input to scripts/lib/build-id.mjs.",
    ];
  return [];
}
