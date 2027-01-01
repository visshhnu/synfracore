"""cr10: flag minutes whose error count jumps above a rolling baseline."""
from collections import deque


def spikes(per_minute_errors, window=10, factor=3.0, floor=5):
    """Return indexes of minutes with errors > max(floor, factor * mean of the previous `window`)."""
    hist, out = deque(maxlen=window), []
    for i, n in enumerate(per_minute_errors):
        if len(hist) == window:
            base = sum(hist) / window
            if n > max(floor, factor * base):
                out.append(i)
        hist.append(n)
    return out


def test_quiet_series_has_no_spikes():
    assert spikes([1, 2, 1, 0, 2] * 6) == []


def test_finds_the_spike():
    series = [2] * 10 + [30] + [2] * 5
    assert spikes(series) == [10]


def test_floor_ignores_tiny_numbers():
    series = [0] * 10 + [3]  # 3 errors after silence is not an incident
    assert spikes(series) == []


def test_needs_a_full_baseline_first():
    assert spikes([100, 100, 100]) == []
