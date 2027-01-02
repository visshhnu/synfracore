"""rc08: "retry 3 times" that actually tries twice, then reports success on failure."""

# ==== BUGGY ====
def with_retries_buggy(fn, retries=3):
    for attempt in range(1, retries):
        try:
            return fn()
        except ConnectionError:
            if attempt == retries:
                raise
    return None


# ==== SOLUTION ====
def with_retries(fn, retries=3):
    """retries = extra attempts after the first, so total attempts = retries + 1.
    The last error is raised, never swallowed into None."""
    for attempt in range(retries + 1):
        try:
            return fn()
        except ConnectionError:
            if attempt == retries:
                raise
    raise AssertionError("unreachable")


# ==== TESTS ====
import pytest


def flaky(failures):
    state = {"calls": 0}

    def fn():
        state["calls"] += 1
        if state["calls"] <= failures:
            raise ConnectionError(f"attempt {state['calls']}")
        return "ok"
    return fn, state


@pytest.mark.parametrize("impl", [
    pytest.param(with_retries_buggy, marks=pytest.mark.xfail(strict=True, reason="bug: only 2 attempts, then returns None")),
    with_retries,
])
def test_three_failures_then_success(impl):
    fn, state = flaky(3)
    assert impl(fn, retries=3) == "ok"
    assert state["calls"] == 4


def test_gives_up_loudly():
    fn, state = flaky(10)
    with pytest.raises(ConnectionError, match="attempt 3"):
        with_retries(fn, retries=2)
    assert state["calls"] == 3
