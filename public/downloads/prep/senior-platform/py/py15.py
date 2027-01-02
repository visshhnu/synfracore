"""py15: parse Prometheus text format and sum a counter by one label."""
import re

# ==== YOUR SOLUTION ====
def parse(text):
    """Yield (name, {labels}, float value) for each sample line; skip # lines and blanks."""
    raise NotImplementedError("your code here")

def sum_by(text, metric, label):
    raise NotImplementedError("your code here")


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
