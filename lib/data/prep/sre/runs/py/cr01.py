"""cr01: count status codes per route from access-log lines (the practice service's format)."""
import re
from collections import Counter, defaultdict

LINE = re.compile(r'^(?P<ts>\S+) (?P<method>[A-Z]+) (?P<route>\S+) (?P<status>\d{3}) (?P<ms>\d+)ms$')


def status_by_route(lines):
    """Return {route: Counter({status: n})}. Malformed lines are counted under None, never crash."""
    out = defaultdict(Counter)
    for line in lines:
        m = LINE.match(line.strip())
        if not m:
            out[None]["malformed"] += 1
            continue
        out[m["route"]][int(m["status"])] += 1
    return dict(out)


def error_ratio(counts):
    """Share of 5xx among all valid responses for one route."""
    total = sum(counts.values())
    return 0.0 if total == 0 else sum(n for s, n in counts.items() if s >= 500) / total


LOG = """2027-01-02T10:00:01Z POST /api/pay 201 41ms
2027-01-02T10:00:01Z POST /api/pay 201 38ms
2027-01-02T10:00:02Z POST /api/pay 503 2ms
2027-01-02T10:00:02Z GET /healthz 200 1ms
2027-01-02T10:00:03Z POST /api/pay 400 3ms
this line is broken
2027-01-02T10:00:04Z POST /api/alarms 202 5ms""".splitlines()


def test_counts_per_route():
    c = status_by_route(LOG)
    assert c["/api/pay"] == Counter({201: 2, 503: 1, 400: 1})
    assert c["/healthz"] == Counter({200: 1})


def test_malformed_lines_are_counted_not_fatal():
    assert status_by_route(LOG)[None]["malformed"] == 1


def test_error_ratio_counts_only_5xx():
    assert error_ratio(status_by_route(LOG)["/api/pay"]) == 0.25


def test_empty_input():
    assert status_by_route([]) == {}
    assert error_ratio(Counter()) == 0.0
