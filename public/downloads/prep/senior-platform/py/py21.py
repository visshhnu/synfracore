"""py21: lint Kubernetes Deployment containers for four common production gaps."""

# ==== YOUR SOLUTION ====
def lint(deployment):
    """Return sorted (container, rule) findings. Rules:
    no-limits (no resources.limits.memory), latest-tag (':latest' or no tag),
    no-readiness (no readinessProbe), may-run-as-root (runAsNonRoot not true at container or pod level)."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def dep(containers, pod_sc=None):
    spec = {"containers": containers}
    if pod_sc:
        spec["securityContext"] = pod_sc
    return {"spec": {"template": {"spec": spec}}}


GOOD = {"name": "api", "image": "registry.example.com:5000/api:1.4.2", "resources": {"limits": {"memory": "256Mi"}},
        "readinessProbe": {"httpGet": {"path": "/ready", "port": 8080}}}


def test_good_container_with_pod_level_nonroot():
    assert lint(dep([GOOD], {"runAsNonRoot": True})) == []


def test_all_rules():
    bad = {"name": "side", "image": "registry.example.com:5000/side"}
    assert lint(dep([bad])) == [("side", "latest-tag"), ("side", "may-run-as-root"), ("side", "no-limits"), ("side", "no-readiness")]


def test_container_can_override_pod_nonroot():
    c = dict(GOOD, securityContext={"runAsNonRoot": False})
    assert lint(dep([c], {"runAsNonRoot": True})) == [("api", "may-run-as-root")]
