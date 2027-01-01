"""ch06: the fix for ch05, on your own laptop only. Same outage, same 20 users.
- Retry at ONE layer only (the edge), at most 3 times.
- Exponential backoff with full jitter (seeded, so the run repeats exactly).
- A circuit breaker: open after 5 failures in a row, probe again after 4 s.
Time is simulated: the backoff advances the clock instead of sleeping."""
import json
import os
import random
import urllib.error
import urllib.request

PROXY = os.environ.get("PROXY_URL", "http://127.0.0.1:3410")
assert PROXY.startswith("http://127.0.0.1"), "chaos runs against localhost only"
rng = random.Random(42)


def pay(sim_time):
    req = urllib.request.Request(PROXY + "/api/pay", method="POST", data=json.dumps({"amount": 49900, "currency": "INR"}).encode(),
                                 headers={"content-type": "application/json", "x-sim-time": f"{sim_time:.3f}"})
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code


class Breaker:
    def __init__(self, limit=5, cooldown=4.0):
        self.limit, self.cooldown, self.fails, self.opened = limit, cooldown, 0, None

    def allow(self, now):
        return self.opened is None or now - self.opened >= self.cooldown  # closed, or half-open probe

    def record(self, ok, now):
        if ok:
            self.fails, self.opened = 0, None
        else:
            self.fails += 1
            if self.opened is not None or self.fails >= self.limit:
                self.opened = now


breaker, clock, outcome = Breaker(), 0.0, {"ok": 0, "failed": 0, "fast-failed": 0}
for user in range(20):
    clock = max(clock, float(user))  # users arrive one per simulated second
    result = None
    for attempt in range(4):  # 1 try + 3 retries, edge only
        if not breaker.allow(clock):
            result = "fast-failed"
            break
        ok = pay(clock) < 500
        breaker.record(ok, clock)
        if ok:
            result = "ok"
            break
        result = "failed"
        clock += rng.uniform(0, min(4.0, 0.5 * 2 ** attempt))  # full jitter
    outcome[result] += 1
stats = json.load(urllib.request.urlopen(PROXY + "/__proxy/stats"))
print(f"users: 20, ok: {outcome['ok']}, failed after retries: {outcome['failed']}, failed fast (breaker open): {outcome['fast-failed']}")
print(f"requests that reached the service's front door: {stats['requests']} ({stats['failed']} during the outage)")
