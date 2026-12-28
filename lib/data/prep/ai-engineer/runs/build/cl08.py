# A token-bucket rate limiter per workspace: 60 requests a minute (the Team
# plan's API limit in the synthetic help centre, KB-013), allowing a burst of
# 10. Time is simulated so the run is repeatable.
class Bucket:
    def __init__(self, rate_per_min, burst):
        self.rate, self.cap, self.tokens, self.t = rate_per_min / 60.0, burst, float(burst), 0.0
    def allow(self, now):
        self.tokens = min(self.cap, self.tokens + (now - self.t) * self.rate)
        self.t = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

b = Bucket(60, burst=10)
burst = [b.allow(0.0) for _ in range(15)]
print("15 requests at t=0s:", burst.count(True), "allowed,", burst.count(False), "get HTTP 429")
print("at t=1s:", b.allow(1.0), "| at t=1.2s:", b.allow(1.2), "| at t=2.5s:", b.allow(2.5))
