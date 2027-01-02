"""py18: a sliding-window rate limiter (N requests per window per client)."""
from collections import deque

# ==== SOLUTION ====
class SlidingWindowLimiter:
    def __init__(self, limit, window_s, clock):
        self.limit, self.window, self.clock = limit, window_s, clock
        self.hits = {}

    def allow(self, client):
        """True and record the hit if the client made fewer than `limit` requests in the last window."""
        now = self.clock()
        q = self.hits.setdefault(client, deque())
        while q and q[0] <= now - self.window:
            q.popleft()
        if len(q) >= self.limit:
            return False
        q.append(now)
        return True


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
