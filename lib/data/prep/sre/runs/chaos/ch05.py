"""ch05: a retry storm, on your own laptop only.
The fault proxy (127.0.0.1:3410) fails every request from simulated second 0
to 10, in front of the practice service. 20 users arrive, one per simulated
second. Two layers (checkout -> gateway) each retry 3 times, at once, with
no backoff: the pattern that turns a short outage into a flood."""
import json
import os
import urllib.error
import urllib.request

PROXY = os.environ.get("PROXY_URL", "http://127.0.0.1:3410")
assert PROXY.startswith("http://127.0.0.1"), "chaos runs against localhost only"


def pay(sim_time):
    req = urllib.request.Request(PROXY + "/api/pay", method="POST", data=json.dumps({"amount": 49900, "currency": "INR"}).encode(),
                                 headers={"content-type": "application/json", "x-sim-time": str(sim_time)})
    try:
        with urllib.request.urlopen(req, timeout=5) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code


def with_retries(fn, retries):
    def call(t):
        for _ in range(retries + 1):
            code = fn(t)
            if code < 500:
                return code
        return code
    return call


gateway = with_retries(pay, 3)  # layer 1 retries the service
checkout = with_retries(gateway, 3)  # layer 2 retries the gateway
results = [checkout(t) for t in range(20)]
stats = json.load(urllib.request.urlopen(PROXY + "/__proxy/stats"))
failed_users = sum(1 for c in results if c >= 500)
print(f"users: 20, failed: {failed_users}, succeeded: {20 - failed_users}")
print(f"requests that reached the service's front door: {stats['requests']} ({stats['failed']} during the outage)")
print(f"attempts per failed user: {stats['failed'] // failed_users}")
