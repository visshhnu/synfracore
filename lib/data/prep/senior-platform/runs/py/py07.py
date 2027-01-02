"""py07: deployments that are short of replicas, from `oc get deployments -o json`."""
import json

# ==== SOLUTION ====
def short_deployments(deploy_json):
    """Return [(namespace/name, available, desired)] where availableReplicas < spec.replicas.
    spec.replicas defaults to 1 when missing; a scaled-to-zero deployment is never 'short'."""
    out = []
    for d in json.loads(deploy_json).get("items", []):
        desired = d.get("spec", {}).get("replicas", 1)
        available = d.get("status", {}).get("availableReplicas", 0)
        if available < desired:
            m = d.get("metadata", {})
            out.append((f"{m.get('namespace')}/{m.get('name')}", available, desired))
    return sorted(out)


# ==== TESTS ====
DEPLOYS = json.dumps({"items": [
    {"metadata": {"namespace": "pay", "name": "api"}, "spec": {"replicas": 3}, "status": {"availableReplicas": 1}},
    {"metadata": {"namespace": "pay", "name": "batch"}, "spec": {"replicas": 0}, "status": {}},
    {"metadata": {"namespace": "alarms", "name": "ingest"}, "spec": {}, "status": {}},
    {"metadata": {"namespace": "alarms", "name": "ok"}, "spec": {"replicas": 2}, "status": {"availableReplicas": 2}},
]})


def test_short_ones():
    assert short_deployments(DEPLOYS) == [("alarms/ingest", 0, 1), ("pay/api", 1, 3)]


def test_scaled_to_zero_is_not_short():
    assert all(name != "pay/batch" for name, _a, _d in short_deployments(DEPLOYS))
