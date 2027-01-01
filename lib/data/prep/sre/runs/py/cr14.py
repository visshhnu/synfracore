"""cr14: consumer lag per partition, and how long the backlog takes to drain."""
import math


def lag(end_offsets, committed):
    """Per-partition lag = end offset - committed offset (never below 0)."""
    return {p: max(0, end_offsets[p] - committed.get(p, 0)) for p in end_offsets}


def drain_seconds(total_lag, consume_per_s, produce_per_s):
    """Seconds to clear the backlog; math.inf if consumers are not faster than producers."""
    net = consume_per_s - produce_per_s
    return math.inf if net <= 0 else math.ceil(total_lag / net)


END = {"0": 10_500, "1": 10_480, "2": 18_900, "3": 10_510}
COMMITTED = {"0": 10_490, "1": 10_470, "2": 9_900, "3": 10_500}


def test_one_hot_partition():
    l = lag(END, COMMITTED)
    assert l == {"0": 10, "1": 10, "2": 9000, "3": 10}
    assert max(l, key=l.get) == "2"


def test_drain_time():
    assert drain_seconds(9030, consume_per_s=400, produce_per_s=250) == 61


def test_never_drains_when_producers_are_faster():
    assert drain_seconds(100, 200, 250) == math.inf


def test_missing_commit_means_full_lag():
    assert lag({"0": 50}, {}) == {"0": 50}
