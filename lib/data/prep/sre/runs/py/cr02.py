"""cr02: p50/p95/p99 latency per route from log lines, nearest-rank, in one pass per route."""
import math
from collections import defaultdict


def percentile(sorted_values, p):
    """Nearest-rank percentile of an already-sorted list."""
    if not sorted_values:
        raise ValueError("no values")
    rank = max(1, math.ceil(p / 100 * len(sorted_values)))
    return sorted_values[min(rank, len(sorted_values)) - 1]


def latency_report(lines, ps=(50, 95, 99)):
    by_route = defaultdict(list)
    for line in lines:
        parts = line.split()
        if len(parts) != 5 or not parts[4].endswith("ms"):
            continue
        by_route[parts[2]].append(int(parts[4][:-2]))
    return {r: {p: percentile(sorted(v), p) for p in ps} for r, v in by_route.items()}


def lines_for(route, values):
    return [f"2027-01-02T10:00:00Z POST {route} 201 {v}ms" for v in values]


def test_percentiles_nearest_rank():
    r = latency_report(lines_for("/api/pay", range(1, 101)))
    assert r["/api/pay"] == {50: 50, 95: 95, 99: 99}


def test_tail_is_visible():
    values = [40] * 95 + [2000] * 5
    r = latency_report(lines_for("/api/pay", values))
    assert r["/api/pay"][50] == 40
    assert r["/api/pay"][99] == 2000


def test_single_value():
    assert latency_report(lines_for("/healthz", [1]))["/healthz"][99] == 1


def test_bad_lines_skipped():
    assert latency_report(["garbage", "a b c d e"]) == {}
