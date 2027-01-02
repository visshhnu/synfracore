"""py19: diff two nested config dicts into added / removed / changed dotted keys."""

# ==== YOUR SOLUTION ====
def flatten(d, prefix=""):
    raise NotImplementedError("your code here")

def config_diff(old, new):
    """Return {"added": {...}, "removed": {...}, "changed": {key: (old, new)}} on dotted keys."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def test_diff():
    old = {"db": {"host": "db-1", "pool": 10}, "log": "info", "tls": {"enabled": True}}
    new = {"db": {"host": "db-2", "pool": 10, "timeout_s": 5}, "tls": {"enabled": True}}
    assert config_diff(old, new) == {"added": {"db.timeout_s": 5}, "removed": {"log": "info"},
                                     "changed": {"db.host": ("db-1", "db-2")}}


def test_type_change_is_a_change():
    assert config_diff({"a": "1"}, {"a": 1})["changed"] == {"a": ("1", 1)}


def test_identical_is_empty():
    assert config_diff({"x": {"y": 1}}, {"x": {"y": 1}}) == {"added": {}, "removed": {}, "changed": {}}
