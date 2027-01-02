"""py27: deduplicate alerts by fingerprint inside a time window."""
import hashlib

# ==== YOUR SOLUTION ====
def fingerprint(alert):
    """Same alert name + sorted labels -> same fingerprint; annotations (free text) are ignored."""
    raise NotImplementedError("your code here")

def dedup(alerts, window_s=300):
    """alerts: time-ordered dicts with "ts" (seconds). Keep the first of each fingerprint and drop
    repeats until window_s has passed since the last one KEPT. Return the kept alerts."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def A(ts, svc="api", note=""):
    return {"ts": ts, "name": "HighErrorRate", "labels": {"service": svc, "env": "prod"}, "annotations": {"note": note}}


def test_label_order_and_annotations_do_not_matter():
    a = {"name": "X", "labels": {"a": "1", "b": "2"}, "annotations": {"s": "one"}}
    b = {"name": "X", "labels": {"b": "2", "a": "1"}, "annotations": {"s": "two"}}
    assert fingerprint(a) == fingerprint(b)


def test_window():
    kept = dedup([A(0), A(60, note="again"), A(120, svc="web"), A(299), A(300), A(500)])
    assert [(k["ts"], k["labels"]["service"]) for k in kept] == [(0, "api"), (120, "web"), (300, "api")]
