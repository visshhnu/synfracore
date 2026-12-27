# Retries with exponential backoff and jitter, around a flaky call.
# The "API" fails twice, then works; sleeping is replaced by a log line.
import random

random.seed(7)
calls = {"n": 0}

def fetch_page(page: int) -> list[str]:
    calls["n"] += 1
    if calls["n"] <= 2:
        raise TimeoutError("upstream timed out")
    return [f"O{100000 + page * 10 + i}" for i in range(3)]

def with_retries(fn, *args, attempts=5, base=1.0, cap=30.0):
    for attempt in range(1, attempts + 1):
        try:
            return fn(*args)
        except TimeoutError as e:
            if attempt == attempts:
                raise
            wait = min(cap, base * 2 ** (attempt - 1)) * random.uniform(0.5, 1.0)
            print(f"attempt {attempt} failed ({e}); would wait {wait:.2f}s")

print(with_retries(fetch_page, 1))
