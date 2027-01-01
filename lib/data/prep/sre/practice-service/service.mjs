// The practice service for the SynfraCore SRE Interview Prep workbook.
// Two fictional systems in one small Node.js file (Node.js 22 or newer, no
// dependencies), served on 127.0.0.1 only:
//   1. a payments API   POST /api/pay, GET /api/pay/<id>
//   2. a telecom alarm pipeline   POST /api/alarms -> in-memory queue -> consumer
// Plus GET /healthz (liveness), GET /readyz (readiness) and GET /metrics
// (Prometheus text format). All data is synthetic and kept in memory.
//
//   node service.mjs                 # http://127.0.0.1:3400
//   PORT=3401 node service.mjs       # another port
//   CONSUMER_RATE=5 node service.mjs # alarms the consumer handles per second
//
// Never expose it beyond localhost: it has no authentication.
import { createServer } from "node:http";

const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT ?? 3400);
const CONSUMER_RATE = Number(process.env.CONSUMER_RATE ?? 50); // alarms per second
const BUCKETS = [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5];

const payments = new Map();
let nextPay = 1;
const queue = [];
let produced = 0, consumed = 0;
let ledgerUp = true; // POST /admin/ledger {"up": false} makes /readyz fail

// Metrics: counters and one histogram, kept by hand (no client library).
const requests = new Map(); // `${route}|${code}` -> count
const hist = new Map(); // route -> { buckets: number[], sum, count }
function observe(route, code, seconds) {
  const k = `${route}|${code}`;
  requests.set(k, (requests.get(k) ?? 0) + 1);
  const h = hist.get(route) ?? { buckets: BUCKETS.map(() => 0), sum: 0, count: 0 };
  BUCKETS.forEach((b, i) => { if (seconds <= b) h.buckets[i]++; });
  h.sum += seconds; h.count++;
  hist.set(route, h);
}
function metricsText() {
  const L = [];
  L.push("# HELP http_requests_total Requests handled, by route and status code.", "# TYPE http_requests_total counter");
  for (const [k, v] of [...requests].sort()) { const [route, code] = k.split("|"); L.push(`http_requests_total{route="${route}",code="${code}"} ${v}`); }
  L.push("# HELP http_request_duration_seconds Request latency, by route.", "# TYPE http_request_duration_seconds histogram");
  for (const [route, h] of [...hist].sort()) {
    BUCKETS.forEach((b, i) => L.push(`http_request_duration_seconds_bucket{route="${route}",le="${b}"} ${h.buckets[i]}`));
    L.push(`http_request_duration_seconds_bucket{route="${route}",le="+Inf"} ${h.count}`);
    L.push(`http_request_duration_seconds_sum{route="${route}"} ${h.sum.toFixed(6)}`, `http_request_duration_seconds_count{route="${route}"} ${h.count}`);
  }
  L.push("# HELP alarms_produced_total Alarms accepted into the pipeline.", "# TYPE alarms_produced_total counter", `alarms_produced_total ${produced}`);
  L.push("# HELP alarms_consumed_total Alarms the consumer finished.", "# TYPE alarms_consumed_total counter", `alarms_consumed_total ${consumed}`);
  L.push("# HELP alarms_consumer_lag Alarms waiting in the queue.", "# TYPE alarms_consumer_lag gauge", `alarms_consumer_lag ${queue.length}`);
  return L.join("\n") + "\n";
}

// The alarm consumer: handles CONSUMER_RATE alarms per second, in ticks of 100 ms.
const perTick = Math.max(1, Math.round(CONSUMER_RATE / 10));
const consumer = setInterval(() => { for (let i = 0; i < perTick && queue.length; i++) { queue.shift(); consumed++; } }, 100);
consumer.unref();

const json = (res, code, body) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(body)); return code; };
function readBody(req) {
  return new Promise((done) => {
    let b = ""; req.on("data", (d) => { b += d; if (b.length > 10_000) req.destroy(); });
    req.on("end", () => { try { done(b ? JSON.parse(b) : {}); } catch { done(null); } });
  });
}

async function handle(req, res) {
  const url = new URL(req.url, `http://${HOST}`);
  const p = url.pathname;
  if (req.method === "GET" && p === "/healthz") return ["/healthz", json(res, 200, { status: "ok" })];
  if (req.method === "GET" && p === "/readyz") return ["/readyz", ledgerUp ? json(res, 200, { ready: true }) : json(res, 503, { ready: false, reason: "ledger unavailable" })];
  if (req.method === "GET" && p === "/metrics") { res.writeHead(200, { "content-type": "text/plain; version=0.0.4" }); res.end(metricsText()); return ["/metrics", 200]; }
  if (req.method === "POST" && p === "/api/pay") {
    const b = await readBody(req);
    if (!b || !Number.isInteger(b.amount) || b.amount <= 0 || b.amount > 10_000_000 || !["INR", "USD"].includes(b.currency)) return ["/api/pay", json(res, 400, { error: "amount (whole paise or cents, 1 to 10000000) and currency (INR or USD) are required" })];
    if (!ledgerUp) return ["/api/pay", json(res, 503, { error: "ledger unavailable, retry later" })];
    const id = `pay_${String(nextPay++).padStart(6, "0")}`;
    const pay = { id, amount: b.amount, currency: b.currency, status: "captured" };
    payments.set(id, pay);
    return ["/api/pay", json(res, 201, pay)];
  }
  if (req.method === "GET" && p.startsWith("/api/pay/")) {
    const pay = payments.get(p.slice("/api/pay/".length));
    return ["/api/pay/:id", pay ? json(res, 200, pay) : json(res, 404, { error: "no such payment" })];
  }
  if (req.method === "POST" && p === "/api/alarms") {
    const b = await readBody(req);
    if (!b || typeof b.site !== "string" || !["critical", "major", "minor"].includes(b.severity)) return ["/api/alarms", json(res, 400, { error: "site and severity (critical, major or minor) are required" })];
    queue.push(b); produced++;
    return ["/api/alarms", json(res, 202, { queued: true, lag: queue.length })];
  }
  if (req.method === "GET" && p === "/api/alarms/lag") return ["/api/alarms/lag", json(res, 200, { produced, consumed, lag: queue.length })];
  if (req.method === "POST" && p === "/admin/ledger") {
    const b = await readBody(req);
    if (!b || typeof b.up !== "boolean") return ["/admin/ledger", json(res, 400, { error: "{\"up\": true|false} required" })];
    ledgerUp = b.up;
    return ["/admin/ledger", json(res, 200, { ledgerUp })];
  }
  return ["other", json(res, 404, { error: "not found" })];
}

const server = createServer(async (req, res) => {
  const t0 = process.hrtime.bigint();
  let route = "other", code = 500;
  try { [route, code] = await handle(req, res); }
  catch { if (!res.headersSent) json(res, 500, { error: "internal error" }); }
  observe(route, code, Number(process.hrtime.bigint() - t0) / 1e9);
});
server.listen(PORT, HOST, () => console.log(`practice service on http://${HOST}:${PORT}`));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
