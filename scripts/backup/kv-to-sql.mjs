#!/usr/bin/env node
// SynfraCore E1 — turn a BLOG_KV export (kv-export.mjs) into SQL that loads
// the kv_store table (supabase/sql/2026-12-e1-kv-store.sql).
//
//   node scripts/backup/kv-to-sql.mjs <blog-kv.json> > kv-load.sql
//
// Short-lived keys are skipped: per-IP rate-limit counters ("ratelimit:")
// and the AI daily quota ("ai-daily-quota:") mean nothing after a restore.
// Keys that had an expiry keep it; keys already expired are skipped.
// Output goes to stdout only (pipe it into psql); nothing is printed about
// the values themselves.

import { readJson } from "./lib.mjs";

export const TRANSIENT_PREFIXES = ["ratelimit:", "ai-daily-quota:"];

export function kvToSql(dump, nowSec = Math.floor(Date.now() / 1000)) {
  const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
  const rows = [];
  let skipped = 0;
  for (const k of dump.keys ?? []) {
    if (k.value === null || TRANSIENT_PREFIXES.some((p) => k.name.startsWith(p))) {
      skipped++;
      continue;
    }
    if (k.expiration && k.expiration <= nowSec) {
      skipped++;
      continue;
    }
    const exp = k.expiration ? `to_timestamp(${Number(k.expiration)})` : "NULL";
    rows.push(`(${q(k.name)}, ${q(k.value)}, ${exp})`);
  }
  const sql =
    "BEGIN;\n" +
    (rows.length
      ? `INSERT INTO kv_store (key, value, expires_at) VALUES\n${rows.join(",\n")}\n` +
        "ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, expires_at = EXCLUDED.expires_at, updated_at = now();\n"
      : "") +
    "COMMIT;\n";
  return { sql, loaded: rows.length, skipped };
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("kv-to-sql.mjs")) {
  const path = process.argv[2];
  if (!path) {
    console.error("usage: kv-to-sql.mjs <blog-kv.json>");
    process.exit(2);
  }
  const { sql, loaded, skipped } = kvToSql(readJson(path));
  process.stdout.write(sql);
  console.error(`kv: ${loaded} keys to load, ${skipped} skipped (rate-limit/quota or expired)`);
}
