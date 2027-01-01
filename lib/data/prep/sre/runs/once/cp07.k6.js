// cp07: an SLO-shaped smoke load test of the payments API ON YOUR LAPTOP ONLY
// (127.0.0.1). 10 virtual users for 20 seconds; the thresholds are the SLO:
// fewer than 0.1% errors, p95 under 250 ms, p99 under 500 ms.
import http from "k6/http";
import { check } from "k6";

const BASE = __ENV.BASE_URL || "http://127.0.0.1:3400";
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(BASE)) throw new Error("localhost only");

export const options = {
  vus: 10,
  duration: "20s",
  thresholds: {
    http_req_failed: ["rate<0.001"],
    "http_req_duration{name:pay}": ["p(95)<250", "p(99)<500"],
    checks: ["rate>0.999"],
  },
};

export default function () {
  const r = http.post(`${BASE}/api/pay`, JSON.stringify({ amount: 49900, currency: "INR" }), { headers: { "content-type": "application/json" }, tags: { name: "pay" } });
  check(r, { "201 captured": (res) => res.status === 201 && res.json("status") === "captured" });
}
