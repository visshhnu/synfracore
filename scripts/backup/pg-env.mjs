#!/usr/bin/env node
// SynfraCore E1 — turn the connection string in an environment variable
// into a libpq env file (PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE,
// PGSSLMODE) for `docker run --env-file`, so the password is never on a
// command line (visible in `ps`), never printed and never in the kit.
//
//   node scripts/backup/pg-env.mjs <VAR_NAME> <out.env>
//
// The out file is created 0600 and the caller deletes it when done.

import { writeFileSync } from "node:fs";

const [varName, outPath] = process.argv.slice(2);
const raw = varName ? process.env[varName] : undefined;
if (!raw) {
  console.error(`pg-env: environment variable ${varName ?? "<name>"} is not set (see docs/DISASTER-RECOVERY.md, owner step 3).`);
  process.exit(2);
}
let u;
try {
  u = new URL(raw);
} catch {
  console.error(`pg-env: ${varName} is not a postgresql:// URL.`);
  process.exit(2);
}
if (!/^postgres(ql)?:$/.test(u.protocol)) {
  console.error(`pg-env: ${varName} must start with postgresql://`);
  process.exit(2);
}
const host = u.hostname;
const sslmode = u.searchParams.get("sslmode") ?? (host === "localhost" || host === "127.0.0.1" || host === "host.docker.internal" ? "disable" : "require");
// --env-file takes values literally (no quotes, no escapes); a newline in a
// value would break the file, so refuse it rather than mangle it.
const lines = {
  PGHOST: host,
  PGPORT: u.port || "5432",
  PGUSER: decodeURIComponent(u.username),
  PGPASSWORD: decodeURIComponent(u.password),
  PGDATABASE: decodeURIComponent(u.pathname.replace(/^\//, "")) || "postgres",
  PGSSLMODE: sslmode,
};
for (const [k, v] of Object.entries(lines)) {
  if (/[\r\n]/.test(v)) {
    console.error(`pg-env: ${k} contains a line break — not supported.`);
    process.exit(2);
  }
}
writeFileSync(outPath, Object.entries(lines).map(([k, v]) => `${k}=${v}`).join("\n") + "\n", { mode: 0o600 });
// Only non-secret facts are printed.
console.log(`pg-env: host ${host}, port ${lines.PGPORT}, sslmode ${sslmode}`);
