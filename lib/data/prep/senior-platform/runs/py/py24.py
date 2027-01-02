"""py24: order service deploys so dependencies go first; report a cycle clearly."""

# ==== SOLUTION ====
class CycleError(ValueError):
    pass


def deploy_order(deps):
    """deps: {service: [services it needs]}. Return a list where every service comes after what it
    needs; among services that are ready at the same time, alphabetical. Unknown needs count as services."""
    nodes = set(deps) | {d for ds in deps.values() for d in ds}
    needs = {n: set(deps.get(n, [])) for n in nodes}
    order = []
    ready = sorted(n for n in nodes if not needs[n])
    while ready:
        n = ready.pop(0)
        order.append(n)
        for m in sorted(nodes):
            if n in needs[m]:
                needs[m].discard(n)
                if not needs[m]:
                    ready.append(m)
        ready.sort()
    if len(order) != len(nodes):
        stuck = sorted(n for n in nodes if needs[n])
        raise CycleError("cycle among: " + ", ".join(stuck))
    return order


# ==== TESTS ====
import pytest


def test_order():
    deps = {"api": ["db", "cache"], "web": ["api"], "worker": ["db"], "db": []}
    assert deploy_order(deps) == ["cache", "db", "api", "web", "worker"]


def test_cycle():
    with pytest.raises(CycleError, match="a, b"):
        deploy_order({"a": ["b"], "b": ["a"], "c": []})
