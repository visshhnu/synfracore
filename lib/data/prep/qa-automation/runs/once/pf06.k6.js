// Ramping load with stages: up, hold, down, in under 30 seconds.
// Each virtual user signs in, then browses. Localhost only.
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE_URL || 'http://127.0.0.1:3300';

export const options = {
  stages: [
    { duration: '8s', target: 10 },
    { duration: '10s', target: 10 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    'http_req_duration{name:login}': ['p(95)<300'],
    'http_req_duration{name:products}': ['p(95)<300'],
    http_req_failed: ['rate<0.01'],
  },
  summaryTrendStats: ['avg', 'med', 'max', 'p(95)', 'p(99)'],
};

export default function () {
  const login = http.post(`${BASE}/api/login`, JSON.stringify({ email: 'ben.k@example.com', password: 'practice-pass-2' }), {
    headers: { 'Content-Type': 'application/json' },
    tags: { name: 'login' },
  });
  check(login, { 'signed in': (r) => r.status === 200 });
  const list = http.get(`${BASE}/api/products?sort=price_asc`, { tags: { name: 'products' } });
  check(list, { '12 products': (r) => r.json('total') === 12 });
  sleep(1);
}
