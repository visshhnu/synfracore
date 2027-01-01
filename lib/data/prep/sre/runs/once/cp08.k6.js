// cp08: overload the alarm pipeline ON YOUR LAPTOP ONLY (127.0.0.1).
// The runner starts the practice service with CONSUMER_RATE=50 (alarms/s).
// k6 sends 100 alarms a second for 20 seconds (an open model: arrivals do not
// wait for responses), so about 50 a second pile up in the queue.
import http from "k6/http";
import { check } from "k6";

const BASE = __ENV.BASE_URL || "http://127.0.0.1:3400";
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(BASE)) throw new Error("localhost only");

export const options = {
  scenarios: {
    alarms: { executor: "constant-arrival-rate", rate: 100, timeUnit: "1s", duration: "20s", preAllocatedVUs: 5, maxVUs: 10 },
  },
  thresholds: { http_req_failed: ["rate<0.01"] },
};

export default function () {
  const r = http.post(`${BASE}/api/alarms`, JSON.stringify({ site: `site-${__ITER % 40}`, severity: __ITER % 10 === 0 ? "critical" : "minor" }), { headers: { "content-type": "application/json" } });
  check(r, { "202 queued": (res) => res.status === 202 });
}

export function teardown() {
  const lag = http.get(`${BASE}/api/alarms/lag`).json();
  // Little's law view: backlog ~ (arrival rate - service rate) x time.
  console.log(`after the run: produced=${lag.produced} consumed=${lag.consumed} backlog=${lag.lag} (expected about (100 - 50) x 20 = 1000)`);
}
