#!/usr/bin/env node
// SynfraCore E1 — from a NEW Clerk account's user export (CSV), write the
// (new_id, email) rows that scripts/backup/sql/remap-user-ids.sql reads.
//
//   node scripts/backup/build-user-map.mjs new-clerk-users.csv > new-ids.csv
//
// Only the id and e-mail columns are copied; everything else in Clerk's
// export (including password digests) is left out.

import { readFileSync } from "node:fs";
import { clerkIdEmailPairs } from "./lib.mjs";

const path = process.argv[2];
if (!path) {
  console.error("usage: build-user-map.mjs <new-clerk-users.csv>");
  process.exit(2);
}
const pairs = clerkIdEmailPairs(readFileSync(path, "utf8")).filter((p) => p.id && p.email);
const q = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
process.stdout.write("new_id,email\n" + pairs.map((p) => `${q(p.id)},${q(p.email)}`).join("\n") + "\n");
console.error(`user map: ${pairs.length} users with an id and e-mail`);
