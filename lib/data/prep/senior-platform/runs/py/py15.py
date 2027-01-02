"""py15: parse Prometheus text format and sum a counter by one label."""
import re

# ==== SOLUTION ====
SAMPLE = re.compile(r'^(?P<name>[a-zA-Z_:][a-zA-Z0-9_:]*)(?:\{(?P<labels>.*)\})?\s+(?P<value>\S+)(?:\s+\d+)?$')
LABEL = re.compile(r'(?P<k>[a-zA-Z_][a-zA-Z0-9_]*)="(?P<v>(?:[^"\\]|\\.)*)"')


def parse(text):
    """Yield (name, {labels}, float value) for each sample line; skip # lines and blanks."""
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        m = SAMPLE.match(line)
        if not m:
            raise ValueError(f"not a sample line: {line!r}")
        labels = {x["k"]: x["v"].replace('\\"', '"').replace("\\\\", "\\") for x in LABEL.finditer(m["labels"] or "")}
        yield m["name"], labels, float(m["value"])


def sum_by(text, metric, label):
    out = {}
    for name, labels, value in parse(text):
        if name == metric:
            key = labels.get(label, "")
            out[key] = out.get(key, 0.0) + value
    return out


# ==== TESTS ====
import pytest

TEXT = """# HELP http_requests_total Requests.
# TYPE http_requests_total counter
http_requests_total{route="/api/pay",code="201"} 120
http_requests_total{route="/api/pay",code="503"} 3
http_requests_total{route="/healthz",code="200"} 50 1735819200000
queue_depth 7
"""


def test_sum_by_route():
    assert sum_by(TEXT, "http_requests_total", "route") == {"/api/pay": 123.0, "/healthz": 50.0}


def test_escaped_quote_in_label():
    assert list(parse('m{msg="say \\"hi\\""} 1'))[0][1] == {"msg": 'say "hi"'}


def test_garbage_rejected():
    with pytest.raises(ValueError):
        list(parse("this is not prometheus"))
