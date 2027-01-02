"""py25: decide promote / rollback / wait for a canary from request and error counts."""

# ==== YOUR SOLUTION ====
def canary_decision(baseline, canary, min_requests=200, max_ratio=1.5, abs_floor=0.01):
    """baseline/canary: {"requests": int, "errors": int}. Rules, in order:
    1. canary requests < min_requests -> "wait" (not enough evidence);
    2. canary error rate <= abs_floor -> "promote" (tiny error rates are noise);
    3. canary rate > baseline rate * max_ratio -> "rollback";
    4. otherwise -> "promote". A baseline with zero requests counts as rate 0."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def test_wait_until_enough_traffic():
    assert canary_decision({"requests": 10000, "errors": 20}, {"requests": 50, "errors": 5}) == "wait"


def test_rollback_on_clear_regression():
    assert canary_decision({"requests": 10000, "errors": 100}, {"requests": 500, "errors": 25}) == "rollback"


def test_promote_when_similar():
    assert canary_decision({"requests": 10000, "errors": 200}, {"requests": 500, "errors": 12}) == "promote"


def test_floor_avoids_false_rollback_on_tiny_rates():
    assert canary_decision({"requests": 10000, "errors": 0}, {"requests": 1000, "errors": 3}) == "promote"
