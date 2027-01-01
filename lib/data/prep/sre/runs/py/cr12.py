"""cr12: from trace spans, find where the time went: self time per span."""


def self_times(spans):
    """spans: list of dicts {id, parent, name, start_ms, end_ms}. Self time = duration minus
    the time covered by direct children (overlapping children counted once)."""
    children = {}
    for s in spans:
        children.setdefault(s["parent"], []).append(s)
    out = {}
    for s in spans:
        kids = sorted((max(c["start_ms"], s["start_ms"]), min(c["end_ms"], s["end_ms"])) for c in children.get(s["id"], []))
        covered, cur_start, cur_end = 0, None, None
        for a, b in kids:
            if cur_end is None or a > cur_end:
                if cur_end is not None:
                    covered += cur_end - cur_start
                cur_start, cur_end = a, b
            else:
                cur_end = max(cur_end, b)
        if cur_end is not None:
            covered += cur_end - cur_start
        out[s["name"]] = s["end_ms"] - s["start_ms"] - covered
    return out


TRACE = [
    {"id": "1", "parent": None, "name": "POST /api/pay", "start_ms": 0, "end_ms": 400},
    {"id": "2", "parent": "1", "name": "fraud-check", "start_ms": 10, "end_ms": 60},
    {"id": "3", "parent": "1", "name": "ledger.write", "start_ms": 60, "end_ms": 380},
    {"id": "4", "parent": "3", "name": "db.query", "start_ms": 70, "end_ms": 110},
]


def test_self_time_shows_the_ledger_itself_is_slow():
    t = self_times(TRACE)
    assert t["POST /api/pay"] == 30
    assert t["ledger.write"] == 280
    assert max(t, key=t.get) == "ledger.write"


def test_parallel_children_are_not_double_counted():
    spans = [
        {"id": "1", "parent": None, "name": "root", "start_ms": 0, "end_ms": 100},
        {"id": "2", "parent": "1", "name": "a", "start_ms": 0, "end_ms": 80},
        {"id": "3", "parent": "1", "name": "b", "start_ms": 20, "end_ms": 90},
    ]
    assert self_times(spans)["root"] == 10


def test_leaf_self_time_is_its_duration():
    assert self_times(TRACE)["db.query"] == 40
