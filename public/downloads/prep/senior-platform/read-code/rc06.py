"""rc06: a mutable default argument leaks tags from one call into the next."""

# ==== BUGGY ====
def build_labels_buggy(app, extra={}):  # noqa: B006 - the bug under review
    extra["app"] = app
    return extra


# ==== SOLUTION ====
def build_labels(app, extra=None):
    """Default to None and copy, so neither the default nor the caller's dict is changed."""
    labels = dict(extra or {})
    labels["app"] = app
    return labels


# ==== TESTS ====
import pytest


@pytest.mark.parametrize("impl", [
    pytest.param(build_labels_buggy, marks=pytest.mark.xfail(strict=True, reason="bug: second call still carries the first call's state")),
    build_labels,
])
def test_calls_are_independent(impl):
    impl("api")
    assert impl("web") == {"app": "web"}
    caller = {"team": "payments"}
    impl("api", caller)
    assert caller == {"team": "payments"}
