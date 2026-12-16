#!/usr/bin/env node
// SynfraCore — static rules for supabase/migrations (npm run check:migrations;
// also run inside test:backup, which is in predeploy). No database, no network.
//
// Rules:
//   1. Files are NNNN_name.sql, numbered 0001, 0002, ... with no gap or repeat.
//   2. Each has exactly one status line: "-- status: proposed" or
//      "-- status: applied YYYY-MM-DD".
//   3. Each has a rollback: supabase/migrations/rollback/<same name>, with no
//      status line.
//   4. service_role GRANT rule: every table a migration creates in the public
//      schema must, in the same file,
//        - enable row level security, and
//        - name service_role explicitly in a GRANT (… ON [TABLE] [public.]t … TO … service_role)
//          or a REVOKE (… ON [TABLE] [public.]t FROM … service_role).
//      Production's default privileges give service_role only REFERENCES,
//      TRIGGER, TRUNCATE and MAINTAIN on new tables (baseline,
//      docs/db-drift-report-2026-12-16.md F8): without an explicit grant,
//      server code using the service-role key gets 42501 on the new table.
//      Tables in other schemas (synfra_migrations.*) are exempt.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// SQL comments out, so a commented-out GRANT does not count.
const stripComments = (sql) => sql.replace(/--[^\n]*/g, "");

export function publicTablesCreated(sql) {
  const out = [];
  const re = /\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?("?[A-Za-z_][\w$]*"?(?:\s*\.\s*"?[A-Za-z_][\w$]*"?)?)/gi;
  for (const m of stripComments(sql).matchAll(re)) {
    const parts = m[1].replace(/"/g, "").split(".").map((s) => s.trim().toLowerCase());
    if (parts.length === 1) out.push(parts[0]);
    else if (parts[0] === "public") out.push(parts[1]);
  }
  return [...new Set(out)];
}

/** Errors for one migration's text (rule 2 and rule 4). */
export function checkMigrationText(name, sql) {
  const errors = [];
  const status = sql.match(/^-- status: .*$/gm) || [];
  if (status.length !== 1 || !/^-- status: (proposed|applied \d{4}-\d{2}-\d{2})$/.test(status[0])) {
    errors.push(`${name}: needs exactly one "-- status: proposed" or "-- status: applied YYYY-MM-DD" line (found ${status.length})`);
  }
  const body = stripComments(sql);
  for (const t of publicTablesCreated(sql)) {
    const tbl = `(?:public\\s*\\.\\s*)?"?${t}"?`;
    const grant = new RegExp(`\\bGRANT\\b[^;]*\\bON\\s+(?:TABLE\\s+)?(?:[^;]*,\\s*)?${tbl}\\b[^;]*\\bTO\\b[^;]*\\bservice_role\\b`, "i");
    const revoke = new RegExp(`\\bREVOKE\\b[^;]*\\bON\\s+(?:TABLE\\s+)?(?:[^;]*,\\s*)?${tbl}\\b[^;]*\\bFROM\\b[^;]*\\bservice_role\\b`, "i");
    const rls = new RegExp(`\\bALTER\\s+TABLE\\s+(?:IF\\s+EXISTS\\s+)?${tbl}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`, "i");
    if (!grant.test(body) && !revoke.test(body)) {
      errors.push(`${name}: creates table ${t} but never names service_role in a GRANT or REVOKE on it (service_role GRANT rule)`);
    }
    if (!rls.test(body)) errors.push(`${name}: creates table ${t} but does not ENABLE ROW LEVEL SECURITY on it`);
  }
  return errors;
}

/** Errors for the whole folder (rules 1–4). */
export function checkMigrationsDir(dir = join(ROOT, "supabase", "migrations")) {
  const errors = [];
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  const bad = files.filter((f) => !/^\d{4}_[a-z0-9_]+\.sql$/.test(f));
  for (const f of bad) errors.push(`${f}: name must be NNNN_lower_snake.sql`);
  const nums = files.filter((f) => !bad.includes(f)).map((f) => Number(f.slice(0, 4)));
  nums.forEach((n, i) => {
    if (n !== i + 1) errors.push(`numbering: expected ${String(i + 1).padStart(4, "0")}, found ${String(n).padStart(4, "0")} (no gaps, no repeats)`);
  });
  for (const f of files) {
    errors.push(...checkMigrationText(f, readFileSync(join(dir, f), "utf8")));
    const rb = join(dir, "rollback", f);
    if (!existsSync(rb)) errors.push(`${f}: no rollback/${f}`);
    else if (/^-- status:/m.test(readFileSync(rb, "utf8"))) errors.push(`rollback/${f}: must not have a status line`);
  }
  return { files, errors };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { files, errors } = checkMigrationsDir();
  if (errors.length) {
    for (const e of errors) console.error(`check:migrations: ${e}`);
    process.exit(1);
  }
  console.log(`check:migrations: ${files.length} migration(s) OK (numbering, status line, rollback, RLS + explicit service_role grants on new tables)`);
}
