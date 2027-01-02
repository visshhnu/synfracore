"""py18: a sliding-window rate limiter (N requests per window per client)."""
from collections import deque

# ==== YOUR SOLUTION ====
class SlidingWindowLimiter:
    def __init__(self, limit, window_s, clock):
        raise NotImplementedError("your code here")

    def allow(self, client):
        """True and record the hit if the client made fewer than `limit` requests in the last window."""
        raise NotImplementedError("your code here")


# ==== TESTS ====
class Clock:
    def __init__(self):
        self.t = 0.0

    def __call__(self):
        return self.t


def test_limit_then_window_slides():
    c = Clock()
    lim = SlidingWindowLimiter(2, 10, c)
    assert [lim.allow("a"), lim.allow("a"), lim.allow("a")] == [True, True, False]
    c.t = 10.0
    assert lim.allow("a") is True


def test_clients_are_independent():
    lim = SlidingWindowLimiter(1, 10, Clock())
    assert (lim.allow("a"), lim.allow("b"), lim.allow("a")) == (True, True, False)
