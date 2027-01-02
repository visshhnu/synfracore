"""py17: a tiny exporter: serve /metrics on 127.0.0.1 with the standard library."""
import http.server
import threading

# ==== YOUR SOLUTION ====
def make_server(get_metrics_text, port=0):
    """Return an HTTPServer bound to 127.0.0.1 that serves get_metrics_text() at /metrics
    (text/plain; version=0.0.4) and 404 elsewhere. port=0 picks a free port."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
import urllib.error
import urllib.request

import pytest


@pytest.fixture
def server():
    calls = {"n": 0}

    def text():
        calls["n"] += 1
        return f"scrapes_total {calls['n']}\n"

    s = make_server(text)
    t = threading.Thread(target=s.serve_forever, daemon=True)
    t.start()
    yield f"http://127.0.0.1:{s.server_address[1]}"
    s.shutdown()
    s.server_close()


def test_metrics_endpoint(server):
    with urllib.request.urlopen(server + "/metrics", timeout=5) as r:
        assert r.headers["Content-Type"].startswith("text/plain; version=0.0.4")
        assert r.read().decode() == "scrapes_total 1\n"


def test_other_paths_404(server):
    with pytest.raises(urllib.error.HTTPError) as e:
        urllib.request.urlopen(server + "/", timeout=5)
    assert e.value.code == 404
