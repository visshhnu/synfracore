#!/usr/bin/env node
// SynfraCore E1 — test:backup (runs in predeploy; no Docker, no network).
//
// Covers: manifest + checksum creation/verification (tamper, missing and
// extra files), restore row-count comparison, CSV counting (Clerk export),
// env-name template (names only), local JWT signing, KV → SQL, the
// OFFLINE_MODE build guard, ignore rules that keep backup output and local
// keys out of the repo, and that the offline Clerk stand-ins export every
// Clerk name the app imports.
//
// The real backup → encrypt → restore round trip needs Docker and is the
// restore drill (docs/DISASTER-RECOVERY.md, "Restore drill").

import { createHmac } from "node:crypto";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildManifest, verifyManifest, sha256sumsText, countCsvRows, clerkIdEmailPairs, compareCounts,
  envNamesFrom, secretsTemplate, signJwtHS256, sha256File,
} from "./backup/lib.mjs";
import { kvToSql } from "./backup/kv-to-sql.mjs";
import { resolveBuildTarget, buildTargetConfig, CLERK_ALIASES, E1_OVERRIDE_VARS, stripJsonc, wranglerVarViolations } from "./lib/build-target.mjs";
import { parseEnvText } from "./portable/env-file.mjs";
import { checkMigrationsDir, checkMigrationText, publicTablesCreated } from "./db/check-migrations.mjs";
import { writeFontMocks } from "./portable/font-mocks.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0;
let fail = 0;
const ok = (cond, name) => {
  if (cond) pass++;
  else {
    fail++;
    console.error(`  FAIL: ${name}`);
  }
};
const throws = (fn, name, re) => {
  try {
    fn();
    ok(false, `${name} (did not throw)`);
  } catch (e) {
    ok(!re || re.test(String(e.message)), `${name} (message: ${e.message})`);
  }
};

// ---------- manifest + checksums ----------
const tmp = mkdtempSync(join(tmpdir(), "synfra-test-backup-"));
try {
  const kit = join(tmp, "kit");
  for (const d of ["code", "db", "deps/npm-cache/_cacache/a", "kv"]) mkdirSync(join(kit, d), { recursive: true });
  writeFileSync(join(kit, "code/main-hash.txt"), "abc123\n");
  writeFileSync(join(kit, "db/row-counts.json"), JSON.stringify({ users: 2, lesson_progress: 5 }));
  writeFileSync(join(kit, "kv/blog-kv.json"), "{}");
  writeFileSync(join(kit, "deps/npm-cache/_cacache/a/one"), "x");
  writeFileSync(join(kit, "deps/npm-cache/_cacache/a/two"), "y");

  const m = await buildManifest(kit, { date: "2026-12-15", tableRowCounts: { users: 2 } });
  ok(m.files.length === 3, "manifest lists the 3 non-cache files");
  ok(m.npmCache.files === 2, "npm cache summarised as a count (2)");
  ok(m.files.every((f) => /^[0-9a-f]{64}$/.test(f.sha256)), "every entry has a SHA-256");
  ok(m.files.find((f) => f.path === "code/main-hash.txt").sha256 === (await sha256File(join(kit, "code/main-hash.txt"))), "SHA-256 matches the file");
  ok(m.date === "2026-12-15" && m.tableRowCounts.users === 2, "meta carried into the manifest");
  ok(sha256sumsText(m).split("\n")[0].match(/^[0-9a-f]{64} {2}\S+$/), "SHA256SUMS is in sha256sum -c format");
  ok((await verifyManifest(kit, m)).length === 0, "untouched kit verifies");

  writeFileSync(join(kit, "kv/blog-kv.json"), "{ }");
  ok((await verifyManifest(kit, m)).some((p) => p.startsWith("checksum mismatch: kv/blog-kv.json")), "a changed file is caught");
  writeFileSync(join(kit, "kv/blog-kv.json"), "{}");
  rmSync(join(kit, "code/main-hash.txt"));
  ok((await verifyManifest(kit, m)).some((p) => p === "missing: code/main-hash.txt"), "a missing file is caught");
  writeFileSync(join(kit, "code/main-hash.txt"), "abc123\n");
  writeFileSync(join(kit, "db/extra.sql"), "-- planted");
  ok((await verifyManifest(kit, m)).some((p) => p === "not in manifest: db/extra.sql"), "an extra file is caught");
  rmSync(join(kit, "db/extra.sql"));
  rmSync(join(kit, "deps/npm-cache/_cacache/a/two"));
  ok((await verifyManifest(kit, m)).some((p) => p.startsWith("npm cache file count")), "a lost npm-cache file is caught");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// ---------- row-count comparison ----------
{
  const exp = { users: 3, lesson_progress: 10 };
  ok(compareCounts(exp, { users: 3, lesson_progress: 10 }).ok, "equal counts pass");
  ok(compareCounts(exp, { users: 3, lesson_progress: 10, kv_store: 4 }).extra.includes("kv_store"), "tables added by the restore are reported, not failed");
  ok(compareCounts(exp, { users: 3, lesson_progress: 10, kv_store: 4 }).ok, "extra table is not a failure");
  ok(!compareCounts(exp, { users: 3, lesson_progress: 9 }).ok, "one missing row fails");
  ok(!compareCounts(exp, { users: 3 }).ok, "a missing table fails");
  ok(compareCounts({ users: "3" }, { users: 3 }).ok, "string vs number counts compare as numbers");
}

// ---------- CSV (Clerk export) ----------
{
  const csv = '﻿id,first_name,primary_email_address\r\nuser_1,"Ann, B",a@x.test\r\nuser_2,"multi\nline",b@x.test\r\n\r\n';
  ok(countCsvRows(csv) === 2, "CSV rows counted with BOM, quoted comma and quoted newline");
  ok(countCsvRows("id\n") === 0, "header-only CSV counts 0");
  const pairs = clerkIdEmailPairs(csv);
  ok(pairs.length === 2 && pairs[1].id === "user_2" && pairs[1].email === "b@x.test", "id/e-mail pairs extracted");
  throws(() => clerkIdEmailPairs("name,phone\nx,1\n"), "CSV without id/e-mail columns is refused", /no recognisable/);
}

// ---------- env names: names only ----------
{
  const example = readFileSync(join(ROOT, ".env.example"), "utf8");
  const names = envNamesFrom(example);
  for (const n of ["CERT_ID_SECRET", "CLERK_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "NEXT_PUBLIC_SUPABASE_URL", "TELEGRAM_BOT_TOKEN"]) {
    ok(names.includes(n), `env names include ${n}`);
  }
  const tpl = secretsTemplate(names);
  ok(tpl.split("\n").filter((l) => l && !l.startsWith("#")).every((l) => /^[A-Z][A-Z0-9_]*=$/.test(l)), "secrets template has names with EMPTY values only");
  const parsed = parseEnvText('A=1\n# c\nB="two"\n  C = \'3\'\nbad line\n');
  ok(parsed.A === "1" && parsed.B === "two" && parsed.C === "3" && Object.keys(parsed).length === 3, "env-file parser");
}

// ---------- local JWT ----------
{
  const secret = "test-secret-not-real-0123456789abcdef";
  const jwt = signJwtHS256({ role: "anon" }, secret);
  const [h, b, s] = jwt.split(".");
  const expect = createHmac("sha256", secret).update(`${h}.${b}`).digest("base64url");
  ok(s === expect, "HS256 signature matches an independent HMAC");
  ok(JSON.parse(Buffer.from(b, "base64url").toString()).role === "anon", "JWT payload round-trips");
}

// ---------- KV → SQL ----------
{
  const now = 1_800_000_000;
  const { sql, loaded, skipped } = kvToSql(
    {
      keys: [
        { name: "likes:post-a", value: "7" },
        { name: "comments:post-a", value: '[{"name":"O\'Brien"}]' },
        { name: "ratelimit:blog:1.2.3.4", value: "3" },
        { name: "ai-daily-quota:2026-12-15", value: "9" },
        { name: "old", value: "x", expiration: now - 1 },
        { name: "later", value: "y", expiration: now + 60 },
      ],
    },
    now
  );
  ok(loaded === 3 && skipped === 3, "KV: 3 loaded, rate-limit/quota/expired skipped");
  ok(sql.includes("'[{\"name\":\"O''Brien\"}]'"), "KV: single quotes escaped");
  ok(sql.includes(`to_timestamp(${now + 60})`), "KV: expiry kept");
  ok(!sql.includes("ratelimit:"), "KV: rate-limit keys never loaded");
}

// ---------- E1 override variables can't reach the Cloudflare build ----------
{
  for (const v of E1_OVERRIDE_VARS.filter((x) => x !== "OFFLINE_MODE")) {
    throws(() => resolveBuildTarget({ [v]: "x" }), `Cloudflare build fails with ${v} in the build env`, /Cloudflare/);
    ok(resolveBuildTarget({ [v]: "x", SYNFRA_BUILD_TARGET: "node" }) === "node", `node build accepts ${v}`);
  }
  ok(resolveBuildTarget({ KV_BACKEND: "" }) === "cloudflare", "empty override var is allowed");
  const realWrangler = readFileSync(join(ROOT, "wrangler.jsonc"), "utf8");
  ok(wranglerVarViolations(realWrangler).length === 0, "real wrangler.jsonc has no E1 vars");
  ok(resolveBuildTarget({}, { wranglerText: realWrangler }) === "cloudflare", "real wrangler.jsonc passes the guard");
  // Planted in memory only, never on disk.
  for (const v of [...E1_OVERRIDE_VARS, "SYNFRA_BUILD_TARGET"]) {
    const planted = realWrangler.replace(/"vars"\s*:\s*\{/, `"vars": { "${v}": "x",`);
    ok(planted !== realWrangler, `plant of ${v} applied`);
    throws(() => resolveBuildTarget({}, { wranglerText: planted }), `wrangler.jsonc vars with ${v} fails the build`, /wrangler/);
  }
  const envPlant = realWrangler.replace(/^\{/, `{ "env": { "staging": { "vars": { "KV_BACKEND": "postgres" } } },`);
  ok(wranglerVarViolations(envPlant).includes("env.staging.vars.KV_BACKEND"), "env.<name>.vars is checked too");
  ok(wranglerVarViolations('{ /* "vars": {"KV_BACKEND":"x"} */ "name": "a" }').length === 0, "commented-out var is ignored");
  ok(stripJsonc('{"u":"https://x.dev/a"} // c').includes("https://x.dev/a"), "stripJsonc keeps // inside strings");
  // Every adapter is statically gated on offCloudflare().
  const gated = {
    "lib/rateLimit.ts": /offCloudflare\(\)\s*&&\s*process\.env\.KV_BACKEND/,
    "lib/ai/backend.ts": /if \(!offCloudflare\(\)\) return "workers-ai"/,
    "lib/supabase/url.ts": /offCloudflare\(\)\s*&&\s*process\.env\.SUPABASE_INTERNAL_URL/,
    "app/api/cron/telegram-dispatch/route.ts": /if \(!offCloudflare\(\)\) return new Response\(null, \{ status: 404 \}\)/,
  };
  for (const [file, re] of Object.entries(gated)) ok(re.test(readFileSync(join(ROOT, file), "utf8")), `${file} gated on offCloudflare()`);
  const tgt = readFileSync(join(ROOT, "lib/runtime/target.ts"), "utf8");
  ok(/isOfflineMode[\s\S]*runtimeTarget\(\) === "offline" && process\.env\.OFFLINE_MODE === "true"/.test(tgt), "isOfflineMode needs the compiled-in offline target");
}

// ---------- backup-full.sh: read-only version pre-check runs first ----------
{
  const sh = readFileSync(join(ROOT, "scripts/backup/backup-full.sh"), "utf8");
  const pre = sh.indexOf("pre-check: server PostgreSQL version");
  ok(pre > 0 && pre < sh.indexOf('step "code:') && pre < sh.indexOf('step "database:'), "version pre-check runs before code/database steps");
  ok(/begin transaction read only/.test(sh) && /select version\(\)/.test(sh), "pre-check is read-only and prints SELECT version()");
  ok(/SERVER_MAJOR > PG_MAX_MAJOR/.test(sh) && /SERVER_MAJOR < PG_MIN_MAJOR/.test(sh) && /UNSUPPORTED/.test(sh), "pre-check stops on unsupported majors");
  ok(/PG_MAX_MAJOR=17/.test(sh) && /PG_IMAGE="postgres:17-alpine"/.test(sh), "PG_MAX_MAJOR matches the pg_dump image");
}

// ---------- relink_user_id cascade: migration 0001 (applied 2026-12-16) ----------
{
  const mig = readFileSync(join(ROOT, "supabase/migrations/0001_relink_user_id_cascade.sql"), "utf8");
  const rb = readFileSync(join(ROOT, "supabase/migrations/rollback/0001_relink_user_id_cascade.sql"), "utf8");
  const t = readFileSync(join(ROOT, "scripts/backup/drill/relink-cascade-test.sh"), "utf8");
  const pkg = readFileSync(join(ROOT, "package.json"), "utf8");
  ok(/^-- status: applied 2026-12-16$/m.test(mig) && /APPLIED on production 2026-12-16/.test(mig), "migration 0001 is recorded as applied 2026-12-16");
  ok((mig.match(/^-- status:/gm) || []).length === 1, "migration 0001 has exactly one status line");
  ok(!/^-- status:/m.test(rb), "rollback has no status line (check:db-drift never applies it)");
  ok(!/0001_relink|relink-cascade-test/.test(pkg), "nothing in package.json runs migration 0001 or its test");
  ok(/^BEGIN;/m.test(mig) && /^COMMIT;/m.test(mig) && /lock_timeout/.test(mig) && /still not ON UPDATE CASCADE/.test(mig), "migration: one transaction, lock_timeout, final check");
  ok(/synfra_migrations\.relink_fk_backup/.test(mig) && /synfra_migrations\.relink_fk_backup/.test(rb), "rollback restores from the migration's saved originals");
  // Production: service_role has no UPDATE on error_logs (baseline), so the
  // function must not write there, or every relink call fails with 42501.
  const fnBody = mig.slice(mig.indexOf("CREATE OR REPLACE FUNCTION public.relink_user_id"));
  ok(!/UPDATE\s+(public\.)?error_logs/i.test(fnBody.slice(0, fnBody.indexOf("$$;"))), "relink_user_id() does not UPDATE error_logs");
  ok(!/DROP SCHEMA synfra_migrations CASCADE/.test(rb), "rollback never drops synfra_migrations with CASCADE");
  // The SQL heredoc uses $1 as a bind parameter, and the q() helper passes
  // its own "$@" to psql; neither is a script argument.
  const shellPart = t.split("<<'SQL'")[0].replace(/^q\(\) \{.*$/m, "");
  ok(t.includes("<<'SQL'") && !/postgres(ql)?:\/\/|SUPABASE_DB_URL|DB_URL/.test(t) && !/\$\{?[1-9@*]/.test(shellPart), "cascade test takes no connection string or argument");
  ok(/scratch_start/.test(t) && /trap cleanup EXIT/.test(t) && /scratch_expected "\$C" relink before:0001/.test(t) && /scratch_expected "\$C" roundtrip before:0001/.test(t), "cascade test builds the pre-0001 state from the baseline in its own container");
}

// ---------- database source of truth: baseline, migrations, drift check ----------
{
  const base = readFileSync(join(ROOT, "supabase/schema/baseline.sql"), "utf8");
  const lib = readFileSync(join(ROOT, "scripts/db/scratch-lib.sh"), "utf8");
  const chk = readFileSync(join(ROOT, "scripts/db/check-db-drift.sh"), "utf8");
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const attrs = readFileSync(join(ROOT, ".gitattributes"), "utf8");
  ok(/NEVER run this against production/.test(base) && /\\if :synfra_baseline_present/.test(base) && /^BEGIN;$/m.test(base) && /^COMMIT;$/m.test(base), "baseline: guarded, one transaction, never-production header");
  ok(!/^\\(un)?restrict /m.test(base), "baseline has no per-dump \\restrict key lines");
  ok(!/^(COPY [^ ]+ .*FROM stdin;|INSERT INTO )/m.test(base) && !/pg_catalog\.setval\(/.test(base), "baseline holds no data rows");
  ok(base.includes("\r\n"), "baseline keeps production's CRLF function bodies byte-for-byte");
  ok(/^supabase\/schema\/baseline\.sql -text$/m.test(attrs) && /^supabase\/schema\/prod-schema-\*\.sql -text$/m.test(attrs), ".gitattributes stores baseline and prod dumps byte-for-byte");
  ok(pkg.scripts["check:db-drift"] === "bash scripts/db/check-db-drift.sh", "npm run check:db-drift is wired");
  ok(!/check:db-drift|check-db-drift/.test(pkg.scripts.predeploy), "check:db-drift is not in predeploy (needs the owner's dump)");
  ok(/--network none/.test(lib) && !/postgres(ql)?:\/\/|SUPABASE_DB_URL/.test(lib + chk), "drift check: no network, no connection string");
  ok(/refusing: .* contains data rows/.test(chk) && /refusing: .* contains a connection string/.test(chk), "drift check refuses dumps with data or a connection string");
  ok(/status: \(applied\|proposed\)/.test(lib), "migrations need a status: applied|proposed line");
}

// ---------- migrations: service_role GRANT rule and folder rules ----------
{
  const { files, errors } = checkMigrationsDir();
  ok(files.length >= 3 && errors.length === 0, `supabase/migrations passes check:migrations (${errors.join("; ") || "ok"})`);
  const ok1 = "-- status: proposed\nCREATE TABLE IF NOT EXISTS public.t1 (id int);\nALTER TABLE public.t1 ENABLE ROW LEVEL SECURITY;\nGRANT SELECT ON TABLE public.t1 TO anon, service_role;\n";
  ok(checkMigrationText("x.sql", ok1).length === 0, "rule accepts: new table + RLS + GRANT naming service_role");
  ok(checkMigrationText("x.sql", ok1.replace("GRANT SELECT ON TABLE public.t1 TO anon, service_role;", "REVOKE ALL ON public.t1 FROM anon, authenticated, service_role;")).length === 0, "rule accepts an explicit REVOKE from service_role");
  ok(checkMigrationText("x.sql", ok1.replace(", service_role", "")).some((e) => /service_role GRANT rule/.test(e)), "rule rejects a new table with no service_role grant");
  ok(checkMigrationText("x.sql", ok1.replace("GRANT SELECT", "-- GRANT SELECT")).some((e) => /service_role GRANT rule/.test(e)), "a commented-out GRANT does not count");
  ok(checkMigrationText("x.sql", ok1.replace("ALTER TABLE public.t1 ENABLE ROW LEVEL SECURITY;\n", "")).some((e) => /ROW LEVEL SECURITY/.test(e)), "rule rejects a new table without RLS");
  ok(checkMigrationText("x.sql", ok1.replace("-- status: proposed\n", "")).some((e) => /status/.test(e)), "rule rejects a migration without a status line");
  ok(checkMigrationText("x.sql", "-- status: applied 2026-12-16\n-- status: proposed\n").some((e) => /status/.test(e)), "rule rejects two status lines");
  ok(publicTablesCreated("CREATE TABLE synfra_migrations.b (x int); CREATE TABLE plain (x int); create table \"public\".\"q\" (x int);").join(",") === "plain,q", "only public/unqualified tables fall under the rule");
  const m2 = readFileSync(join(ROOT, "supabase/migrations/0002_slug_aliases.sql"), "utf8");
  const m3 = readFileSync(join(ROOT, "supabase/migrations/0003_revoke_anon_authenticated_ddl_privileges.sql"), "utf8");
  ok(/^-- status: applied 2026-12-16$/m.test(m2) && /^-- status: applied 2026-12-16$/m.test(m3) && !/NOT RUN on production/.test(m2 + m3), "0002 and 0003 are recorded as applied 2026-12-16");
  ok(/ARRAY\['TRUNCATE', 'TRIGGER', 'REFERENCES', 'MAINTAIN'\]/.test(m3) && /server_version_num'\)::int >= 170000/.test(m3), "0003 revokes MAINTAIN too, only on PostgreSQL 17+");
  ok(/REVOKE %s ON TABLE %s FROM anon, authenticated/.test(m3) && /REVOKE %s ON TABLES FROM anon, authenticated/.test(m3) && !/service_role/.test(m3.replace(/--[^\n]*/g, "")), "0003 revokes only from anon/authenticated, tables + default privileges");
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  ok(pkg.scripts["check:migrations"] === "node scripts/db/check-migrations.mjs", "npm run check:migrations is wired");
  ok(!/test-migrations/.test(pkg.scripts.predeploy || ""), "scratch migration test (Docker) is not in predeploy");
  // 0004: 0001's exact body; rollback = production's CRLF body, kept by -text.
  const m4 = readFileSync(join(ROOT, "supabase/migrations/0004_relink_user_id_exact_body.sql"), "latin1");
  const r4 = readFileSync(join(ROOT, "supabase/migrations/rollback/0004_relink_user_id_exact_body.sql"), "latin1");
  const m1 = readFileSync(join(ROOT, "supabase/migrations/0001_relink_user_id_cascade.sql"), "latin1");
  const fn = (t) => { const i = t.indexOf("CREATE OR REPLACE FUNCTION public.relink_user_id"); return i < 0 ? "" : t.slice(i, t.indexOf("$$;", i) + 3); };
  ok(fn(m4) !== "" && fn(m4) === fn(m1) && !/\r/.test(m4), "0004 carries 0001's function statement exactly (no CR)");
  ok(/^-- status: applied 2026-12-16$/m.test(m4) && !/NOT RUN on production/.test(m4) && /SET LOCAL lock_timeout = '5s'/.test(m4) && /has_function_privilege\('service_role'/.test(m4) && /IN \('anon', 'authenticated'\)/.test(m4), "0004: applied 2026-12-16, lock_timeout 5s, EXECUTE check");
  const crlfBody = (t) => { const i = t.indexOf("CREATE OR REPLACE FUNCTION public.relink_user_id"); const a = t.indexOf("AS $$", i) + 5; return t.slice(a, t.indexOf("$$;", a)); };
  ok(/^\r\nBEGIN\r\n[\s\S]*END;\r\n$/.test(crlfBody(r4)) && !/--/.test(crlfBody(r4)) && (r4.match(/\r/g) || []).length === 7, "rollback 0004 holds production's CRLF body (7 CR, no comments)");
  ok(/^supabase\/migrations\/rollback\/0004_relink_user_id_exact_body\.sql -text$/m.test(readFileSync(join(ROOT, ".gitattributes"), "utf8")), "rollback 0004 is stored -text");
  // Byte-exact dump comparison: filter inside the container, never with a host
  // grep (a Windows/MSYS grep drops CR bytes, hiding line-ending differences).
  for (const f of ["scripts/db/check-db-drift.sh", "scripts/db/test-migrations.sh", "scripts/backup/drill/relink-cascade-test.sh"]) {
    const t = readFileSync(join(ROOT, f), "utf8");
    ok(/scratch_dump "\$C"/.test(t) && !/pg_dump[^\n]*\|\s*(grep|sed)/.test(t.replace(/^\s*#.*$/gm, "")), `${f} compares dumps via scratch_dump (CR-preserving)`);
  }
  ok(/docker exec "\$1" sh -c "pg_dump [^"]*\\\n\s*\| grep -vE/.test(readFileSync(join(ROOT, "scripts/db/scratch-lib.sh"), "utf8")), "scratch_dump filters inside the container");

  // Instagram: "not configured" until a migration adding its columns is applied.
  const ig = readFileSync(join(ROOT, "lib/social/instagram.ts"), "utf8");
  const route = readFileSync(join(ROOT, "app/settings/social/instagram/callback/route.ts"), "utf8");
  const flag = /export const INSTAGRAM_DB_COLUMNS_APPLIED = (true|false);/.exec(ig)?.[1];
  const migDir = join(ROOT, "supabase/migrations");
  const igApplied = readdirSync(migDir).filter((f) => /^\d{4}_.*\.sql$/.test(f))
    .map((f) => readFileSync(join(migDir, f), "utf8"))
    .some((t) => /^-- status: applied /m.test(t) && /\baccess_token\b/.test(t.replace(/--[^\n]*/g, "")));
  ok(flag !== undefined && (flag === "true") === igApplied, `INSTAGRAM_DB_COLUMNS_APPLIED (${flag}) matches whether an applied migration adds the Instagram columns (${igApplied})`);
  ok(/if \(!INSTAGRAM_DB_COLUMNS_APPLIED \|\| !appId \|\| !appSecret\) return \{ ok: false, reason: "not_configured" \}/.test(ig), "getInstagramConfig is not_configured without the columns or the credentials");
  const gi = route.indexOf("getInstagramConfig()"), ex = route.indexOf("exchangeInstagramAuthCode(config.");
  ok(gi > 0 && ex > gi && !/process\.env\.INSTAGRAM_/.test(route), "callback checks getInstagramConfig() before any token exchange");
}

// ---------- OFFLINE_MODE build guard ----------
{
  ok(resolveBuildTarget({}) === "cloudflare", "no variables → Cloudflare build");
  ok(resolveBuildTarget({ OFFLINE_MODE: "false" }) === "cloudflare", "OFFLINE_MODE=false is allowed");
  ok(resolveBuildTarget({ OFFLINE_MODE: "" }) === "cloudflare", "empty OFFLINE_MODE is allowed");
  throws(() => resolveBuildTarget({ OFFLINE_MODE: "true" }), "OFFLINE_MODE on a Cloudflare build fails", /never reach/);
  throws(() => resolveBuildTarget({ OFFLINE_MODE: "1", npm_lifecycle_event: "pages:build" }), "OFFLINE_MODE=1 via pages:build fails", /never reach/);
  throws(() => resolveBuildTarget({ OFFLINE_MODE: "true", SYNFRA_BUILD_TARGET: "node" }), "OFFLINE_MODE on the node build fails", /never reach/);
  throws(() => resolveBuildTarget({ OFFLINE_MODE: "true", SYNFRA_BUILD_TARGET: "offline", npm_lifecycle_event: "build" }), "offline target through OpenNext's `npm run build` fails", /build:offline/);
  throws(() => resolveBuildTarget({ OFFLINE_MODE: "true", SYNFRA_BUILD_TARGET: "offline", npm_lifecycle_event: "pages:build" }), "offline target through pages:build fails", /build:offline/);
  throws(() => resolveBuildTarget({ SYNFRA_BUILD_TARGET: "offline", npm_lifecycle_event: "build:offline" }), "offline target without OFFLINE_MODE=true fails", /OFFLINE_MODE=true/);
  throws(() => resolveBuildTarget({ SYNFRA_BUILD_TARGET: "vercel" }), "unknown target fails", /not valid/);
  ok(resolveBuildTarget({ OFFLINE_MODE: "true", SYNFRA_BUILD_TARGET: "offline", npm_lifecycle_event: "build:offline" }) === "offline", "npm run build:offline is allowed");
  ok(resolveBuildTarget({ SYNFRA_BUILD_TARGET: "node" }) === "node", "node target allowed");
  ok(JSON.stringify(buildTargetConfig("cloudflare")) === JSON.stringify({ env: { SYNFRA_BUILD_TARGET: "cloudflare" } }), "Cloudflare config gets only the compiled-in target");
  ok(buildTargetConfig("node").env?.SYNFRA_BUILD_TARGET === "node" && buildTargetConfig("offline").env?.SYNFRA_BUILD_TARGET === "offline", "node/offline compile in their target");
  ok(buildTargetConfig("node").output === "standalone" && !buildTargetConfig("node").turbopack, "node: standalone, no Clerk aliases");
  ok(buildTargetConfig("offline").turbopack?.resolveAlias?.["@clerk/nextjs/server"] === "./lib/offline/clerk-server.ts", "offline: Clerk aliased");
}

// ---------- Cloudflare build untouched ----------
{
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const pb = pkg.scripts["pages:build"];
  ok(!/SYNFRA_BUILD_TARGET|OFFLINE_MODE|portable|standalone/.test(pb), "pages:build has no portable/offline step");
  ok(pkg.scripts.deploy === "npm run pages:build && opennextjs-cloudflare populateCache local && wrangler deploy", "deploy script unchanged");
  const wr = readFileSync(join(ROOT, "wrangler.jsonc"), "utf8");
  ok(!/OFFLINE_MODE|SYNFRA_BUILD_TARGET|KV_BACKEND|AI_BACKEND|CRON_SECRET|SUPABASE_INTERNAL_URL/.test(wr), "wrangler.jsonc sets none of the E1 switches");
  ok(readFileSync(join(ROOT, "deploy/docker/Dockerfile"), "utf8").includes("npm run build:node"), "Dockerfile uses build:node, not pages:build");
  // The repo's .npmrc (legacy-peer-deps) must reach the image's npm ci, or the
  // install fails on the lock file (found by the E1 Docker drill).
  ok(!existsSync(join(ROOT, ".npmrc")) || /^COPY [^\n]*\.npmrc/m.test(readFileSync(join(ROOT, "deploy/docker/Dockerfile"), "utf8")), "Dockerfile copies .npmrc into the npm ci stage");
  ok(!readFileSync(join(ROOT, "deploy/docker/Dockerfile"), "utf8").split("\n").some((l) => /^\s*RUN\b.*(wrangler|opennextjs|pages:build)/.test(l)), "Dockerfile never runs wrangler/OpenNext");
}

// ---------- offline stand-ins: only via the alias, and complete ----------
{
  const srcFiles = [];
  const walk = (d) => {
    for (const e of readdirSync(join(ROOT, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) walk(p);
      else if (/\.(tsx?|mjs)$/.test(e.name)) srcFiles.push(p);
    }
  };
  ["app", "lib", "components"].forEach(walk);
  srcFiles.push("proxy.ts");
  const used = { "@clerk/nextjs": new Set(), "@clerk/nextjs/server": new Set(), "@clerk/nextjs/webhooks": new Set() };
  for (const f of srcFiles) {
    if (f.startsWith("lib/offline/")) continue;
    const text = readFileSync(join(ROOT, f), "utf8");
    ok(!/from\s+["'][^"']*lib\/offline\//.test(text), `${f} does not import lib/offline directly`);
    for (const m of text.matchAll(/import\s*(?:type\s*)?\{([^}]+)\}\s*from\s*["'](@clerk\/nextjs(?:\/server|\/webhooks)?)["']/g)) {
      if (/^import\s+type/.test(m[0])) continue;
      for (const name of m[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
        if (!name.startsWith("type ")) used[m[2]].add(name);
      }
    }
  }
  for (const [pkgName, file] of Object.entries(CLERK_ALIASES)) {
    const shim = readFileSync(join(ROOT, file), "utf8");
    for (const name of used[pkgName]) {
      ok(new RegExp(`export\\s+(?:async\\s+)?(?:function|const)\\s+${name}\\b`).test(shim), `${file} exports ${name} (imported from ${pkgName})`);
    }
  }
  ok(used["@clerk/nextjs/server"].has("auth"), "import scan found the Clerk server imports");
  const server = readFileSync(join(ROOT, "lib/offline/clerk-server.ts"), "utf8");
  ok(/OFFLINE_MODE !== "true"/.test(server) && /SYNFRA_BUILD_TARGET !== "offline"/.test(server), "server stand-in refuses to run unless offline mode is on at runtime");
}

// ---------- backup output and keys stay out of the repo ----------
{
  const gi = readFileSync(join(ROOT, ".gitignore"), "utf8");
  for (const p of ["backups/", "*.age", "*.gpg", "*.dump", ".env.offline", ".env.selfhost", ".env.local"]) {
    ok(gi.split(/\r?\n/).includes(p), `.gitignore has ${p}`);
  }
  const di = readFileSync(join(ROOT, ".dockerignore"), "utf8").split(/\r?\n/);
  for (const p of [".git", ".env.*", "backups", "node_modules", "docs"]) ok(di.includes(p), `.dockerignore has ${p}`);
  const tracked = execSync("git ls-files", { cwd: ROOT, encoding: "utf8" }).split("\n");
  ok(!tracked.some((f) => /\.(age|gpg|dump)$/.test(f) || f.startsWith("backups/") || /(^|\/)\.env\.(offline|selfhost|local)$/.test(f)), "no backup output or local key file is tracked");
  const sh = readFileSync(join(ROOT, "scripts/backup/backup-full.sh"), "utf8");
  ok(/must be outside the repository/.test(sh), "backup refuses an --out inside the repo");
  ok(!/echo[^\n]*\$\{?SUPABASE_DB_URL/.test(sh) && !/\$\{!DB_URL_VAR\}/.test(sh), "backup never echoes the database URL");
  ok(/rm -rf "\$KIT"/.test(sh) && /decrypt check OK/.test(sh), "plain kit deleted only after the decrypt check");
  const cron = readFileSync(join(ROOT, "app/api/cron/telegram-dispatch/route.ts"), "utf8");
  ok(/status: 404/.test(cron) && /MIN_SECRET_LENGTH/.test(cron), "cron route is inert (404) without a long CRON_SECRET");
  const ai = readFileSync(join(ROOT, "app/api/ai/route.ts"), "utf8");
  ok(ai.indexOf("aiBackend()") > 0 && ai.indexOf("aiBackend()") < ai.indexOf('process.env.AI_ASSISTANT_ENABLED !== "true"'), "/api/ai gives the offline/off message before the launch-flag message");
  const compat = readFileSync(join(ROOT, "scripts/backup/sql/supabase-compat.sql"), "utf8");
  ok(!/PASSWORD\s+'/i.test(compat), "compat SQL holds no password");
}

// ---------- Google fonts for offline builds ----------
{
  const list = JSON.parse(readFileSync(join(ROOT, "scripts/backup/google-fonts.json"), "utf8")).fonts;
  const found = [];
  const walk = (d) => {
    for (const e of readdirSync(join(ROOT, d), { withFileTypes: true })) {
      const p = `${d}/${e.name}`;
      if (e.isDirectory()) walk(p);
      else if (/\.(tsx?|jsx?)$/.test(e.name)) {
        const t = readFileSync(join(ROOT, p), "utf8");
        for (const m of t.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']next\/font\/google["']/g)) {
          for (const n of m[1].split(",").map((x) => x.trim()).filter(Boolean)) found.push({ file: p, name: n });
        }
      }
    }
  };
  ["app", "components", "lib"].forEach(walk);
  for (const { file, name } of found) {
    ok(list.some((f) => f.import === name && f.source === file), `google-fonts.json covers ${name} in ${file} (offline build needs it)`);
  }
  ok(list.every((f) => f.url.startsWith("https://fonts.googleapis.com/css2?")), "font URLs are Google Fonts CSS2 URLs");
  const t2 = mkdtempSync(join(tmpdir(), "synfra-test-fonts-"));
  try {
    mkdirSync(join(t2, "cache/files"), { recursive: true });
    writeFileSync(join(t2, "cache/fonts.json"), JSON.stringify({ "https://fonts.googleapis.com/css2?family=X": { css: "src: url(https://fonts.gstatic.com/s/x/a.woff2) format('woff2');", files: { "https://fonts.gstatic.com/s/x/a.woff2": "abc.woff2" } } }));
    const mockPath = writeFontMocks(join(t2, "cache"), t2);
    const text = readFileSync(mockPath, "utf8");
    ok(text.startsWith("module.exports =") && !text.includes("fonts.gstatic.com") && /\/cache\/files\/abc\.woff2/.test(text), "font mock points at the local file, not Google");
  } finally {
    rmSync(t2, { recursive: true, force: true });
  }
}

console.log(`test:backup — ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
