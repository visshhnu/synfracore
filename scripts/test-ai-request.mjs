// /ai-assistant → /api/ai request gate (APP1, 2026-12-23). Run with:
//   npm run test:ai-request   (self-test: node scripts/test-ai-request.mjs --self-test)
//
// LESSON9 open item (3): the assistant page sent `model:
// "claude-haiku-4-5-20251001"`, but app/api/ai/route.ts reads only `system`
// and `messages` and pins its own model and max_tokens. APP1 stopped sending
// the field. This gate proves:
// 1. The client builds its body only through lib/ai/assistantRequest.ts, and
//    no `model` field or Claude model id is left in AIAssistantClient.tsx.
// 2. assistantRequestBody() has no `model` key (keys: max_tokens, system,
//    messages).
// 3. The REAL route, bundled with esbuild (Clerk, Cloudflare context and KV
//    replaced by in-memory stubs, no network), answers that body: it calls
//    the AI binding with its own pinned model and max_tokens and the system
//    prompt first, returns { response }, and assistantReply() shows the
//    text. A body that still carries `model` produces the identical AI call
//    (the field was never used). Signed out → 401 text; flag off →
//    coming_soon text; quota hit → quota text.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";

const require = createRequire(import.meta.url);
const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const CLIENT = join(ROOT, "app/ai-assistant/AIAssistantClient.tsx");
const ROUTE_MODEL = "@cf/meta/llama-3.1-8b-instruct-fp8-fast";
const ROUTE_MAX_TOKENS = 500;

/** Pure: problems with the client source text. */
export function clientProblems(src) {
  const out = [];
  if (/\bmodel\s*:/.test(src)) out.push("AIAssistantClient.tsx still sets a `model` field");
  if (/claude-[a-z0-9-]+/i.test(src)) out.push("AIAssistantClient.tsx still names a Claude model id");
  if (!/JSON\.stringify\(assistantRequestBody\(/.test(src)) out.push("AIAssistantClient.tsx must build its body with assistantRequestBody()");
  if (!/assistantReply\(data\)/.test(src)) out.push("AIAssistantClient.tsx must read the reply with assistantReply()");
  return out;
}

/** Pure: problems with a request body the client would send. */
export function bodyProblems(body) {
  const out = [];
  if (Object.prototype.hasOwnProperty.call(body, "model")) out.push("request body has a `model` field");
  const keys = Object.keys(body).sort().join(",");
  if (keys !== "max_tokens,messages,system") out.push(`request body keys are ${keys}, expected max_tokens,messages,system`);
  if (typeof body.system !== "string" || !body.system.startsWith("You are SynfraAI")) out.push("request body lost its system prompt");
  if (!Array.isArray(body.messages)) out.push("request body has no messages array");
  return out;
}

/** Pure: problems with the AI call the route made for a given history. */
export function aiCallProblems(call, system, history) {
  const out = [];
  if (!call) return ["the route made no AI call"];
  if (call.model !== ROUTE_MODEL) out.push(`route called model ${call.model}, expected its pinned ${ROUTE_MODEL}`);
  if (call.input?.max_tokens !== ROUTE_MAX_TOKENS) out.push(`route sent max_tokens ${call.input?.max_tokens}, expected its pinned ${ROUTE_MAX_TOKENS}`);
  const want = JSON.stringify([{ role: "system", content: system }, ...history]);
  if (JSON.stringify(call.input?.messages) !== want) out.push("route did not send the system prompt followed by the history");
  return out;
}

const STUBS = {
  "@clerk/nextjs/server": "export async function auth() { return { userId: globalThis.__aiTest.userId }; }",
  "@opennextjs/cloudflare": "export function getCloudflareContext() { return { env: { AI: globalThis.__aiTest.ai } }; }",
  "@/lib/rateLimit": "export function getBlogKv() { return undefined; } export async function isRateLimited() { return globalThis.__aiTest.quotaHit; }",
};
const stubPlugin = {
  name: "ai-test-stubs",
  setup(b) {
    b.onResolve({ filter: /^(@clerk\/nextjs\/server|@opennextjs\/cloudflare|@\/lib\/rateLimit)$/ }, (a) => ({ path: a.path, namespace: "stub" }));
    b.onLoad({ filter: /.*/, namespace: "stub" }, (a) => ({ contents: STUBS[a.path], loader: "js" }));
  },
};

function load(entry) {
  const dir = mkdtempSync(join(tmpdir(), "synfracore-ai-req-"));
  try {
    const r = buildSync({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, logLevel: "silent" });
    writeFileSync(join(dir, "m.cjs"), r.outputFiles[0].contents);
    return require(join(dir, "m.cjs"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

async function main() {
  const problems = [];
  problems.push(...clientProblems(readFileSync(CLIENT, "utf8")));
  const { assistantRequestBody, assistantReply, ASSISTANT_SYSTEM_PROMPT } = load(join(ROOT, "lib/ai/assistantRequest.ts"));
  const history = [{ role: "user", content: "What does a readiness probe do?" }];
  const body = assistantRequestBody(history);
  problems.push(...bodyProblems(body));

  // esbuild's plugin API needs the async build; buildSync takes no plugins.
  const { build } = await import("esbuild");
  const dir = mkdtempSync(join(tmpdir(), "synfracore-ai-route-"));
  let route;
  try {
    const r = await build({ entryPoints: [join(ROOT, "app/api/ai/route.ts")], bundle: true, platform: "node", format: "cjs", write: false, alias: { "@": ROOT }, plugins: [stubPlugin], logLevel: "silent" });
    writeFileSync(join(dir, "route.cjs"), r.outputFiles[0].contents);
    route = require(join(dir, "route.cjs"));
  } finally { rmSync(dir, { recursive: true, force: true }); }

  const env = { ...process.env };
  delete process.env.SYNFRA_BUILD_TARGET; delete process.env.AI_BACKEND; // the Cloudflare path production runs
  const quiet = console.error; console.error = () => {};
  const call = async (sent, { userId = "user_test", enabled = "true", quotaHit = false } = {}) => {
    const calls = [];
    globalThis.__aiTest = { userId, quotaHit, ai: { async run(model, input) { calls.push({ model, input }); return { response: "A failing readiness probe takes the pod out of the Service." }; } } };
    process.env.AI_ASSISTANT_ENABLED = enabled;
    const res = await route.POST(new Request("https://synfracore.com/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sent) }));
    return { status: res.status, data: await res.json(), calls };
  };
  try {
    const ok = await call(body);
    if (ok.status !== 200) problems.push(`route answered ${ok.status}, expected 200`);
    problems.push(...aiCallProblems(ok.calls[0], ASSISTANT_SYSTEM_PROMPT, history));
    if (assistantReply(ok.data) !== "A failing readiness probe takes the pod out of the Service.") problems.push("assistantReply() did not show the model's reply");

    const old = await call({ ...body, model: "claude-haiku-4-5-20251001" });
    if (JSON.stringify(old.calls) !== JSON.stringify(ok.calls)) problems.push("a body WITH `model` changed the AI call: the route does read it");

    const out = await call(body, { userId: null });
    if (out.status !== 401 || !assistantReply(out.data).startsWith("Sign in required") || out.calls.length) problems.push("signed-out request: expected 401, the sign-in text and no AI call");
    const off = await call(body, { enabled: "false" });
    if (off.data.status !== "coming_soon" || !assistantReply(off.data).includes("switched off") || off.calls.length) problems.push("flag off: expected coming_soon text and no AI call");
    const quota = await call(body, { quotaHit: true });
    if (quota.data.status !== "quota_exceeded" || !assistantReply(quota.data).includes("usage cap") || quota.calls.length) problems.push("quota hit: expected the quota text and no AI call");
  } finally {
    console.error = quiet;
    for (const k of ["SYNFRA_BUILD_TARGET", "AI_BACKEND", "AI_ASSISTANT_ENABLED"]) { if (k in env) process.env[k] = env[k]; else delete process.env[k]; }
    delete globalThis.__aiTest;
  }

  if (problems.length) { console.log(`test:ai-request — FAIL, ${problems.length} problem(s):`); for (const p of problems) console.log(`  - ${p}`); process.exit(1); }
  console.log(`test:ai-request — OK: the assistant's body has no model field; the real route (stubbed auth/AI/KV) calls ${ROUTE_MODEL} with max_tokens ${ROUTE_MAX_TOKENS}, returns the reply, and gives the same AI call when a model field is sent; 401, off and quota replies read correctly.`);
}

function selfTest() {
  let fail = 0;
  const hit = (name, probs, needle) => { if (!probs.some((p) => p.includes(needle))) { fail++; console.log(`  FAIL: ${name} — not caught`); } };
  const goodSrc = "body: JSON.stringify(assistantRequestBody(history)),\nconst reply = assistantReply(data);";
  if (clientProblems(goodSrc).length) { fail++; console.log("  FAIL: clean client source is flagged"); }
  hit("model field back in the client", clientProblems(goodSrc + '\nmodel: "x",'), "`model` field");
  hit("Claude id back in the client", clientProblems(goodSrc + "\n// claude-haiku-4-5"), "Claude model id");
  hit("inline body again", clientProblems("body: JSON.stringify({ system, messages }),\nconst reply = assistantReply(data);"), "assistantRequestBody()");
  hit("inline reply parsing again", clientProblems("body: JSON.stringify(assistantRequestBody(history)),"), "assistantReply()");
  const good = { max_tokens: 1000, system: "You are SynfraAI x", messages: [] };
  if (bodyProblems(good).length) { fail++; console.log("  FAIL: clean body is flagged"); }
  hit("model in the body", bodyProblems({ ...good, model: "claude-haiku-4-5-20251001" }), "`model` field");
  hit("extra key", bodyProblems({ ...good, temperature: 0 }), "keys are");
  hit("lost system prompt", bodyProblems({ ...good, system: "" }), "system prompt");
  const sys = "S", hist = [{ role: "user", content: "q" }];
  const goodCall = { model: ROUTE_MODEL, input: { max_tokens: ROUTE_MAX_TOKENS, messages: [{ role: "system", content: sys }, ...hist] } };
  if (aiCallProblems(goodCall, sys, hist).length) { fail++; console.log("  FAIL: clean AI call is flagged"); }
  hit("route uses the client's model", aiCallProblems({ ...goodCall, model: "claude-haiku-4-5-20251001" }, sys, hist), "pinned");
  hit("route uses the client's max_tokens", aiCallProblems({ ...goodCall, input: { ...goodCall.input, max_tokens: 1000 } }, sys, hist), "max_tokens 1000");
  hit("system prompt dropped", aiCallProblems({ ...goodCall, input: { ...goodCall.input, messages: hist } }, sys, hist), "system prompt");
  hit("no AI call", aiCallProblems(undefined, sys, hist), "no AI call");
  console.log(fail ? `test:ai-request self-test — ${fail} FAIL` : "test:ai-request self-test — OK (14 cases)");
  if (fail) process.exit(1);
}

if (process.argv.includes("--self-test")) selfTest();
else await main();
