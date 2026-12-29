// A short k6 load test with pass/fail thresholds. Localhost only: never
// point a load test at a system you do not own.
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE_URL || 'http://127.0.0.1:3300';

export const options = {
  vus: 5,
  duration: '15s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<200', 'p(99)<400'],
    checks: ['rate>0.99'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(95)', 'p(99)'],
};

export default function () {
  const res = http.get(`${BASE}/api/products?category=games`);
  check(res, {
    'status is 200': (r) => r.status === 200,
    'four games': (r) => r.json('total') === 4,
  });
  sleep(0.5);
}
