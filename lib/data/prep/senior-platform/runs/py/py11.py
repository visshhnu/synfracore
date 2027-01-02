"""py11: call a REST API with retries on 5xx and network errors, never on 4xx."""
import json
import urllib.error
import urllib.request

# ==== SOLUTION ====
RETRYABLE = {429, 500, 502, 503, 504}


def get_json(url, opener=urllib.request.urlopen, attempts=3, sleep=lambda s: None, timeout=5):
    """GET url and return parsed JSON. Retry up to `attempts` times on retryable HTTP codes and
    network errors, with 0.5 s, 1 s, 2 s ... between tries. Raise the last error when out of tries."""
    last = None
    for i in range(attempts):
        try:
            with opener(url, timeout=timeout) as r:
                return json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            if e.code not in RETRYABLE:
                raise
            last = e
        except (urllib.error.URLError, TimeoutError) as e:
            last = e
        if i < attempts - 1:
            sleep(0.5 * 2 ** i)
    raise last


# ==== TESTS ====
import io

import pytest


class FakeOpener:
    """Returns the queued results in order: an int is an HTTP error code, bytes a body, an exception is raised."""
    def __init__(self, *results):
        self.results, self.calls = list(results), 0

    def __call__(self, url, timeout):
        self.calls += 1
        r = self.results.pop(0)
        if isinstance(r, int):
            raise urllib.error.HTTPError(url, r, "err", {}, io.BytesIO(b""))
        if isinstance(r, Exception):
            raise r
        return io.BytesIO(r)


def test_retries_then_succeeds():
    waits = []
    op = FakeOpener(503, urllib.error.URLError("reset"), b'{"ok": true}')
    assert get_json("http://127.0.0.1/x", opener=op, sleep=waits.append) == {"ok": True}
    assert (op.calls, waits) == (3, [0.5, 1.0])


def test_no_retry_on_404():
    op = FakeOpener(404, b"{}")
    with pytest.raises(urllib.error.HTTPError):
        get_json("http://127.0.0.1/x", opener=op)
    assert op.calls == 1


def test_gives_up_after_attempts():
    op = FakeOpener(500, 502, 503)
    with pytest.raises(urllib.error.HTTPError) as e:
        get_json("http://127.0.0.1/x", opener=op)
    assert e.value.code == 503
