"""cr07: a circuit breaker: closed -> open after N failures -> half-open after a cool-down."""


class CircuitOpen(Exception):
    pass


class Breaker:
    def __init__(self, failures_to_open, cooldown_s, clock):
        self.limit, self.cooldown, self.clock = failures_to_open, cooldown_s, clock
        self.state, self.failures, self.opened_at = "closed", 0, None

    def call(self, fn):
        if self.state == "open":
            if self.clock() - self.opened_at < self.cooldown:
                raise CircuitOpen("failing fast")
            self.state = "half-open"  # let one probe through
        try:
            result = fn()
        except Exception:
            self._failure()
            raise
        self.state, self.failures = "closed", 0
        return result

    def _failure(self):
        self.failures += 1
        if self.state == "half-open" or self.failures >= self.limit:
            self.state, self.opened_at = "open", self.clock()


class Clock:
    t = 0.0

    def __call__(self):
        return self.t


def boom():
    raise ConnectionError("down")


def attempt(b, fn):
    try:
        b.call(fn)
        return "ok"
    except CircuitOpen:
        return "fast-fail"
    except ConnectionError:
        return "error"


def test_opens_after_three_failures_then_fails_fast():
    b = Breaker(3, 10, Clock())
    assert [attempt(b, boom) for _ in range(5)] == ["error"] * 3 + ["fast-fail"] * 2


def test_half_open_probe_success_closes():
    c = Clock()
    b = Breaker(3, 10, c)
    for _ in range(3):
        attempt(b, boom)
    c.t = 10.0
    assert attempt(b, lambda: "ok") == "ok" and b.state == "closed"


def test_half_open_probe_failure_reopens():
    c = Clock()
    b = Breaker(3, 10, c)
    for _ in range(3):
        attempt(b, boom)
    c.t = 10.0
    assert attempt(b, boom) == "error" and b.state == "open"
    assert attempt(b, lambda: "ok") == "fast-fail"


def test_success_resets_the_count():
    b = Breaker(3, 10, Clock())
    attempt(b, boom)
    attempt(b, boom)
    attempt(b, lambda: "ok")
    attempt(b, boom)
    assert b.state == "closed"
