"""py06: pods that are not ready, from `kubectl get pods -o json` (or `oc get pods -o json`)."""
import json

# ==== SOLUTION ====
def not_ready(pods_json):
    """Return [(namespace/name, phase, restarts)] for pods whose Ready condition is not True,
    sorted by restarts (highest first). Missing fields are treated as not ready / 0 restarts."""
    out = []
    for pod in json.loads(pods_json).get("items", []):
        meta, status = pod.get("metadata", {}), pod.get("status", {})
        ready = any(c.get("type") == "Ready" and c.get("status") == "True" for c in status.get("conditions", []))
        if ready:
            continue
        restarts = sum(cs.get("restartCount", 0) for cs in status.get("containerStatuses", []))
        out.append((f"{meta.get('namespace', '?')}/{meta.get('name', '?')}", status.get("phase", "Unknown"), restarts))
    return sorted(out, key=lambda t: (-t[2], t[0]))


# ==== TESTS ====
PODS = json.dumps({"items": [
    {"metadata": {"namespace": "pay", "name": "api-1"}, "status": {"phase": "Running",
        "conditions": [{"type": "Ready", "status": "True"}], "containerStatuses": [{"restartCount": 0}]}},
    {"metadata": {"namespace": "pay", "name": "api-2"}, "status": {"phase": "Running",
        "conditions": [{"type": "Ready", "status": "False"}], "containerStatuses": [{"restartCount": 7}, {"restartCount": 1}]}},
    {"metadata": {"namespace": "alarms", "name": "worker-0"}, "status": {"phase": "Pending"}},
]})


def test_lists_not_ready_by_restarts():
    assert not_ready(PODS) == [("pay/api-2", "Running", 8), ("alarms/worker-0", "Pending", 0)]


def test_empty_list():
    assert not_ready('{"items": []}') == []
