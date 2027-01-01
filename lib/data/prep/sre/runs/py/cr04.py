"""cr04: multi-window burn-rate check over a stream of per-minute counts."""
from collections import deque


class BurnRateAlert:
    """Fires when BOTH the long and the short window burn faster than `threshold`."""

    def __init__(self, slo, long_min, short_min, threshold):
        self.budget = 1 - slo
        self.long, self.short = deque(maxlen=long_min), deque(maxlen=short_min)
        self.threshold = threshold

    @staticmethod
    def _rate(window):
        total = sum(t for _, t in window)
        return 0.0 if total == 0 else sum(b for b, _ in window) / total

    def add_minute(self, bad, total):
        self.long.append((bad, total))
        self.short.append((bad, total))
        return self.firing()

    def firing(self):
        return (self._rate(self.long) / self.budget > self.threshold
                and self._rate(self.short) / self.budget > self.threshold)


def feed(alert, minutes, bad, total=1000):
    return [alert.add_minute(bad, total) for _ in range(minutes)]


def test_clean_traffic_never_fires():
    a = BurnRateAlert(0.999, 60, 5, 14.4)
    assert not any(feed(a, 120, 0))


def test_full_outage_fires_within_two_minutes():
    a = BurnRateAlert(0.999, 60, 5, 14.4)
    feed(a, 60, 0)
    assert feed(a, 2, 1000)[-1] is True


def test_short_blip_does_not_fire():
    a = BurnRateAlert(0.999, 60, 5, 14.4)
    feed(a, 60, 0)
    assert not any(feed(a, 2, 200))  # 2 minutes at 20%: long window stays low


def test_clears_after_the_fix_even_with_a_dirty_long_window():
    a = BurnRateAlert(0.999, 60, 5, 14.4)
    feed(a, 60, 0)
    assert feed(a, 60, 50)[-1] is True  # 5% for an hour
    assert feed(a, 5, 0)[-1] is False  # short window clean again
