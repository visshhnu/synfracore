"""rc04: a broad `except:` turns a typo and a real outage into the same quiet "False"."""
import json

# ==== BUGGY ====
def is_healthy_buggy(raw):
    try:
        return json.loads(raw)["status"] == "ok"
    except:  # noqa: E722 - the bug under review
        return False


# ==== SOLUTION ====
class BadHealthResponse(ValueError):
    pass


def is_healthy(raw):
    """Catch only what the parse can raise, and say what went wrong. Programming errors still surface."""
    try:
        body = json.loads(raw)
    except json.JSONDecodeError as e:
        raise BadHealthResponse(f"not JSON: {e.msg}") from e
    if not isinstance(body, dict) or "status" not in body:
        raise BadHealthResponse("no 'status' field")
    return body["status"] == "ok"


# ==== TESTS ====
import pytest


@pytest.mark.parametrize("impl", [
    pytest.param(is_healthy_buggy, marks=pytest.mark.xfail(strict=True, reason="bug: garbage reads as 'unhealthy', not as an error")),
    is_healthy,
])
def test_garbage_is_an_error_not_a_verdict(impl):
    with pytest.raises(ValueError):
        impl("<html>502 Bad Gateway</html>")


def test_real_answers():
    assert is_healthy('{"status": "ok"}') is True
    assert is_healthy('{"status": "degraded"}') is False


def test_keyboard_interrupt_is_not_swallowed_by_the_fix(monkeypatch):
    def boom(_):
        raise KeyboardInterrupt
    monkeypatch.setattr(json, "loads", boom)
    with pytest.raises(KeyboardInterrupt):
        is_healthy("{}")
