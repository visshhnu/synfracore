"""py17: a tiny exporter: serve /metrics on 127.0.0.1 with the standard library."""
import http.server
import threading

# ==== SOLUTION ====
def make_server(get_metrics_text, port=0):
    """Return an HTTPServer bound to 127.0.0.1 that serves get_metrics_text() at /metrics
    (text/plain; version=0.0.4) and 404 elsewhere. port=0 picks a free port."""
    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path != "/metrics":
                self.send_error(404)
                return
            body = get_metrics_text().encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; version=0.0.4; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *args):  # keep test output quiet
            pass

    return http.server.HTTPServer(("127.0.0.1", port), Handler)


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
