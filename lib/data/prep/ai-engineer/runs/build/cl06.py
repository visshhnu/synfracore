# Retries with exponential backoff and full jitter, honouring Retry-After.
# The API is SIMULATED: it answers 429 (rate limited) twice, then 529
# (overloaded) once, then succeeds. Seeded random, so the delays repeat.
import random

random.seed(7)
responses = [(429, 2), (429, None), (529, None), (200, None)]  # (status, Retry-After seconds)

def call_with_retries(max_attempts=5, base=0.5, cap=8.0):
    waited = 0.0
    for attempt in range(1, max_attempts + 1):
        status, retry_after = responses.pop(0)
        if status == 200:
            return f"ok on attempt {attempt}, waited {waited:.2f}s in total"
        if status not in (429, 500, 502, 503, 529):
            return f"give up: {status} is not retryable"
        delay = retry_after if retry_after is not None else random.uniform(0, min(cap, base * 2 ** (attempt - 1)))
        print(f"attempt {attempt}: HTTP {status} -> wait {delay:.2f}s")
        waited += delay  # real code: time.sleep(delay)
    return "give up: out of attempts, fall back or tell the user"

print(call_with_retries())
