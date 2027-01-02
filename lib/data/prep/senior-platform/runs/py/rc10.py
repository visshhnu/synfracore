"""rc10: a maintenance-window check compares a local naive time with a UTC schedule."""
from datetime import datetime, time, timezone

# ==== BUGGY ====
def in_window_buggy(now, start=time(1, 0), end=time(3, 0)):
    """Window is 01:00-03:00 UTC. `now` may arrive in any time zone."""
    return start <= now.time() < end


# ==== SOLUTION ====
def in_window(now, start=time(1, 0), end=time(3, 0)):
    """Refuse naive datetimes, convert to UTC, then compare. Handles windows that cross midnight."""
    if now.tzinfo is None:
        raise ValueError("naive datetime: pass an aware time (for example datetime.now(timezone.utc))")
    t = now.astimezone(timezone.utc).time()
    return start <= t < end if start <= end else (t >= start or t < end)


# ==== TESTS ====
from datetime import timedelta

import pytest

IST = timezone(timedelta(hours=5, minutes=30), "IST")


@pytest.mark.parametrize("impl", [
    pytest.param(in_window_buggy, marks=pytest.mark.xfail(strict=True, reason="bug: 07:00 IST is 01:30 UTC, but the check says no")),
    in_window,
])
def test_other_time_zone(impl):
    assert impl(datetime(2027, 1, 5, 7, 0, tzinfo=IST)) is True


def test_naive_refused():
    with pytest.raises(ValueError):
        in_window(datetime(2027, 1, 5, 2, 0))


def test_window_across_midnight():
    assert in_window(datetime(2027, 1, 5, 23, 30, tzinfo=timezone.utc), start=time(23, 0), end=time(1, 0)) is True
    assert in_window(datetime(2027, 1, 5, 12, 0, tzinfo=timezone.utc), start=time(23, 0), end=time(1, 0)) is False
