"""py27: deduplicate alerts by fingerprint inside a time window."""
import hashlib

# ==== SOLUTION ====
def fingerprint(alert):
    """Same alert name + sorted labels -> same fingerprint; annotations (free text) are ignored."""
    key = alert["name"] + "|" + ",".join(f"{k}={v}" for k, v in sorted(alert.get("labels", {}).items()))
    return hashlib.sha256(key.encode()).hexdigest()[:16]


def dedup(alerts, window_s=300):
    """alerts: time-ordered dicts with "ts" (seconds). Keep the first of each fingerprint and drop
    repeats until window_s has passed since the last one KEPT. Return the kept alerts."""
    last_kept = {}
    kept = []
    for a in alerts:
        fp = fingerprint(a)
        if fp in last_kept and a["ts"] - last_kept[fp] < window_s:
            continue
        last_kept[fp] = a["ts"]
        kept.append(a)
    return kept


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
