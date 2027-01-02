"""py06: pods that are not ready, from `kubectl get pods -o json` (or `oc get pods -o json`)."""
import json

# ==== YOUR SOLUTION ====
def not_ready(pods_json):
    """Return [(namespace/name, phase, restarts)] for pods whose Ready condition is not True,
    sorted by restarts (highest first). Missing fields are treated as not ready / 0 restarts."""
    raise NotImplementedError("your code here")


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
