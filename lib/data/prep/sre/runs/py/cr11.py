"""cr11: group alerts by labels (like Alertmanager's group_by) and drop exact duplicates."""
import hashlib
import json


def fingerprint(labels):
    return hashlib.sha256(json.dumps(labels, sort_keys=True).encode()).hexdigest()[:12]


def group(alerts, group_by):
    """alerts: list of label dicts. Returns {group key tuple: [unique alerts]} in arrival order."""
    groups, seen = {}, set()
    for a in alerts:
        fp = fingerprint(a)
        if fp in seen:
            continue
        seen.add(fp)
        key = tuple(a.get(k, "") for k in group_by)
        groups.setdefault(key, []).append(a)
    return groups


ALERTS = [
    {"alertname": "PodCrashLooping", "service": "payments", "pod": "pay-1"},
    {"alertname": "PodCrashLooping", "service": "payments", "pod": "pay-2"},
    {"alertname": "PodCrashLooping", "service": "payments", "pod": "pay-1"},  # repeat
    {"alertname": "ConsumerLagHigh", "service": "alarm-pipeline", "partition": "3"},
]


def test_groups_by_alertname_and_service():
    g = group(ALERTS, ["alertname", "service"])
    assert len(g) == 2
    assert len(g[("PodCrashLooping", "payments")]) == 2


def test_duplicates_are_dropped():
    assert sum(len(v) for v in group(ALERTS, ["alertname"]).values()) == 3


def test_fingerprint_ignores_key_order():
    assert fingerprint({"a": "1", "b": "2"}) == fingerprint({"b": "2", "a": "1"})


def test_missing_group_label_is_its_own_group():
    g = group([{"alertname": "X"}], ["alertname", "service"])
    assert ("X", "") in g
