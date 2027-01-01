"""A tiny fault-injecting proxy for the SynfraCore SRE workbook (Python 3.10+,
standard library only). It sits in front of the practice service ON YOUR OWN
LAPTOP and adds latency or errors, so you can watch retries, timeouts and
circuit breakers behave. Never point it at a system you do not own.

    python fault_proxy.py --port 3410 --target http://127.0.0.1:3400 --outage 0:10
    python fault_proxy.py --error-rate 0.2 --seed 7
    python fault_proxy.py --latency-ms 300

Faults:
  --outage START:END  answer 503 to every request whose time is in [START, END)
                      seconds. Time is the X-Sim-Time request header when the
                      client sends one (a simulated clock, so a demo gives the
                      same numbers every run), otherwise seconds since start.
  --error-rate R      answer 503 to a share R of requests (seeded, repeatable).
  --latency-ms N      wait N ms before forwarding.
GET /__proxy/stats returns {"requests": n, "failed": n, "forwarded": n};
POST /__proxy/reset sets them to 0.
"""
import argparse
import json
import random
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "127.0.0.1"  # localhost only, always


def make_handler(cfg, stats, lock, rng, started):
    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, *args):
            pass

        def _send(self, code, body, ctype="application/json"):
            data = body if isinstance(body, bytes) else json.dumps(body).encode()
            self.send_response(code)
            self.send_header("content-type", ctype)
            self.send_header("content-length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def _handle(self):
            if self.path == "/__proxy/stats":
                with lock:
                    return self._send(200, dict(stats))
            if self.path == "/__proxy/reset" and self.command == "POST":
                with lock:
                    for k in stats:
                        stats[k] = 0
                return self._send(200, {"reset": True})
            length = int(self.headers.get("content-length") or 0)
            body = self.rfile.read(length) if length else None
            now = float(self.headers.get("x-sim-time", time.monotonic() - started))
            with lock:
                stats["requests"] += 1
                fail = cfg.outage is not None and cfg.outage[0] <= now < cfg.outage[1]
                fail = fail or (cfg.error_rate > 0 and rng.random() < cfg.error_rate)
                if fail:
                    stats["failed"] += 1
            if cfg.latency_ms:
                time.sleep(cfg.latency_ms / 1000)
            if fail:
                return self._send(503, {"error": "injected fault"})
            req = urllib.request.Request(cfg.target + self.path, data=body, method=self.command,
                                         headers={"content-type": self.headers.get("content-type", "application/json")})
            try:
                with urllib.request.urlopen(req, timeout=5) as r:
                    code, data, ctype = r.status, r.read(), r.headers.get("content-type", "application/json")
            except urllib.error.HTTPError as e:
                code, data, ctype = e.code, e.read(), e.headers.get("content-type", "application/json")
            with lock:
                stats["forwarded"] += 1
            self._send(code, data, ctype)

        do_GET = do_POST = _handle

    return Handler


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("--port", type=int, default=3410)
    p.add_argument("--target", default="http://127.0.0.1:3400")
    p.add_argument("--outage", default=None, help="START:END seconds")
    p.add_argument("--error-rate", type=float, default=0.0)
    p.add_argument("--latency-ms", type=int, default=0)
    p.add_argument("--seed", type=int, default=1)
    cfg = p.parse_args(argv)
    if not cfg.target.startswith(("http://127.0.0.1", "http://localhost")):
        p.error("--target must be on this machine (127.0.0.1 or localhost)")
    cfg.outage = tuple(float(x) for x in cfg.outage.split(":")) if cfg.outage else None
    stats = {"requests": 0, "failed": 0, "forwarded": 0}
    server = ThreadingHTTPServer((HOST, cfg.port), make_handler(cfg, stats, threading.Lock(), random.Random(cfg.seed), time.monotonic()))
    print(f"fault proxy on http://{HOST}:{cfg.port} -> {cfg.target}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
