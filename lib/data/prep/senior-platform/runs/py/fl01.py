"""fl01 (Mock B, 45 minutes): SLO report from an access log.

Each line: `<iso-time> <method> <route> <status> <latency_ms>`. Lines that do not match are counted
as "skipped", never guessed. For every route return requests, error rate (status >= 500), p95 latency
(nearest-rank) and breach = error rate > slo_error or p95 > slo_p95_ms. Sort routes by breach first,
then error rate descending, then route.
"""
import math
import re

# ==== SOLUTION ====
LINE = re.compile(r"^\S+ (?P<method>[A-Z]+) (?P<route>/\S*) (?P<status>\d{3}) (?P<ms>\d+(?:\.\d+)?)$")


def p95(values):
    ordered = sorted(values)
    return ordered[max(0, math.ceil(0.95 * len(ordered)) - 1)]


def slo_report(lines, slo_error=0.01, slo_p95_ms=300):
    per_route, skipped = {}, 0
    for line in lines:
        m = LINE.match(line.strip())
        if not m:
            skipped += 1
            continue
        r = per_route.setdefault(m["route"], {"n": 0, "err": 0, "ms": []})
        r["n"] += 1
        r["err"] += int(m["status"]) >= 500
        r["ms"].append(float(m["ms"]))
    rows = []
    for route, r in per_route.items():
        rate = r["err"] / r["n"]
        lat = p95(r["ms"])
        rows.append({"route": route, "requests": r["n"], "error_rate": round(rate, 4), "p95_ms": lat,
                     "breach": rate > slo_error or lat > slo_p95_ms})
    rows.sort(key=lambda x: (not x["breach"], -x["error_rate"], x["route"]))
    return {"routes": rows, "skipped": skipped}


# ==== TESTS ====
def log(route, status, ms, n=1):
    return [f"2027-01-02T10:00:00Z GET {route} {status} {ms}"] * n


LINES = (log("/api/pay", 200, 120, 95) + log("/api/pay", 503, 900, 5)
         + log("/api/search", 200, 80, 19) + log("/api/search", 200, 420, 1)
         + log("/healthz", 200, 2, 50) + ["garbage line", ""])


def test_report():
    rep = slo_report(LINES)
    assert rep["skipped"] == 2
    assert [(r["route"], r["breach"]) for r in rep["routes"]] == [("/api/pay", True), ("/api/search", False), ("/healthz", False)]
    pay = rep["routes"][0]
    assert (pay["requests"], pay["error_rate"], pay["p95_ms"]) == (100, 0.05, 120.0)


def test_nearest_rank_p95():
    assert p95(list(range(1, 21))) == 19
    assert p95([7]) == 7


def test_latency_breach_alone():
    rep = slo_report(log("/slow", 200, 500, 10))
    assert rep["routes"][0]["breach"] is True and rep["routes"][0]["error_rate"] == 0.0
