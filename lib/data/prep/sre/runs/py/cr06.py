"""cr06: a token-bucket rate limiter with an injectable clock."""


class TokenBucket:
    def __init__(self, rate_per_s, burst, clock):
        self.rate, self.burst, self.clock = rate_per_s, burst, clock
        self.tokens, self.last = float(burst), clock()

    def allow(self, cost=1):
        now = self.clock()
        self.tokens = min(self.burst, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False


class FakeClock:
    def __init__(self):
        self.t = 0.0

    def __call__(self):
        return self.t


def test_burst_then_limit():
    c = FakeClock()
    b = TokenBucket(rate_per_s=10, burst=5, clock=c)
    assert [b.allow() for _ in range(7)] == [True] * 5 + [False] * 2


def test_refills_at_the_rate():
    c = FakeClock()
    b = TokenBucket(10, 5, c)
    for _ in range(5):
        b.allow()
    c.t = 0.3  # 3 tokens back
    assert [b.allow() for _ in range(4)] == [True, True, True, False]


def test_never_exceeds_burst():
    c = FakeClock()
    b = TokenBucket(10, 5, c)
    c.t = 100.0
    assert sum(b.allow() for _ in range(10)) == 5


def test_steady_rate_over_a_second():
    c = FakeClock()
    b = TokenBucket(10, 1, c)
    allowed = 0
    for i in range(100):  # one request every 10 ms for 1 s
        c.t = i * 0.01
        allowed += b.allow()
    assert allowed == 10
