"""cr09: parse Prometheus text exposition and compute an error ratio from it."""
import re

SAMPLE = re.compile(r'^(?P<name>[a-zA-Z_:][a-zA-Z0-9_:]*)(?:\{(?P<labels>[^}]*)\})?\s+(?P<value>\S+)$')
LABEL = re.compile(r'(\w+)="((?:[^"\\]|\\.)*)"')


def parse(text):
    """Return a list of (name, labels dict, float value); comments and blank lines skipped."""
    out = []
    for line in text.splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        m = SAMPLE.match(line.strip())
        if not m:
            raise ValueError(f"bad line: {line!r}")
        labels = dict(LABEL.findall(m["labels"] or ""))
        out.append((m["name"], labels, float(m["value"])))
    return out


def error_ratio(samples, route):
    rows = [(l, v) for n, l, v in samples if n == "http_requests_total" and l.get("route") == route]
    total = sum(v for _, v in rows)
    return 0.0 if not total else sum(v for l, v in rows if l.get("code", "").startswith("5")) / total


TEXT = """# HELP http_requests_total Requests handled, by route and status code.
# TYPE http_requests_total counter
http_requests_total{route="/api/pay",code="201"} 950
http_requests_total{route="/api/pay",code="503"} 50
http_requests_total{route="/healthz",code="200"} 3000
alarms_consumer_lag 17
"""


def test_parses_samples_and_labels():
    s = parse(TEXT)
    assert ("alarms_consumer_lag", {}, 17.0) in s
    assert s[0] == ("http_requests_total", {"route": "/api/pay", "code": "201"}, 950.0)


def test_error_ratio_for_one_route():
    assert error_ratio(parse(TEXT), "/api/pay") == 0.05


def test_health_checks_do_not_dilute_the_ratio():
    assert error_ratio(parse(TEXT), "/healthz") == 0.0


def test_rejects_garbage():
    try:
        parse("not a metric line at all!")
    except ValueError:
        return
    raise AssertionError("garbage must raise")
