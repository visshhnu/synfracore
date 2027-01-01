"""cr13: config drift: compare the desired config with what is running."""


def drift(desired, actual, path=""):
    """Return sorted list of (path, kind, desired, actual); kind is missing|extra|changed."""
    out = []
    for k in sorted(set(desired) | set(actual)):
        p = f"{path}.{k}" if path else k
        if k not in actual:
            out.append((p, "missing", desired[k], None))
        elif k not in desired:
            out.append((p, "extra", None, actual[k]))
        elif isinstance(desired[k], dict) and isinstance(actual[k], dict):
            out.extend(drift(desired[k], actual[k], p))
        elif desired[k] != actual[k]:
            out.append((p, "changed", desired[k], actual[k]))
    return out


DESIRED = {"replicas": 3, "timeouts": {"connect_ms": 200, "read_ms": 800}, "retries": 2}
ACTUAL = {"replicas": 2, "timeouts": {"connect_ms": 200, "read_ms": 5000}, "debug": True}


def test_finds_every_difference():
    assert drift(DESIRED, ACTUAL) == [
        ("debug", "extra", None, True),
        ("replicas", "changed", 3, 2),
        ("retries", "missing", 2, None),
        ("timeouts.read_ms", "changed", 800, 5000),
    ]


def test_no_drift():
    assert drift(DESIRED, DESIRED) == []


def test_type_change_is_a_change():
    assert drift({"a": {"b": 1}}, {"a": 5}) == [("a", "changed", {"b": 1}, 5)]
