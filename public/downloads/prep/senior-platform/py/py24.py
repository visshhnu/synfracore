"""py24: order service deploys so dependencies go first; report a cycle clearly."""

# ==== YOUR SOLUTION ====
class CycleError(ValueError):
    pass


def deploy_order(deps):
    """deps: {service: [services it needs]}. Return a list where every service comes after what it
    needs; among services that are ready at the same time, alphabetical. Unknown needs count as services."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
import pytest


def test_order():
    deps = {"api": ["db", "cache"], "web": ["api"], "worker": ["db"], "db": []}
    assert deploy_order(deps) == ["cache", "db", "api", "web", "worker"]


def test_cycle():
    with pytest.raises(CycleError, match="a, b"):
        deploy_order({"a": ["b"], "b": ["a"], "c": []})
