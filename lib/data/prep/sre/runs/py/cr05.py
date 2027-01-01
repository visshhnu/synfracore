"""cr05: a retry wrapper with exponential backoff, full jitter and a retry budget."""
import random


class RetryError(Exception):
    pass


def retry(call, *, attempts=4, base=0.1, cap=2.0, retry_on=(ConnectionError, TimeoutError),
          sleep=None, rng=None):
    """Call `call()` up to `attempts` times. Sleep a random time in [0, min(cap, base*2**n)]
    between tries (full jitter). Only retry errors that are safe to retry."""
    rng = rng or random.Random()
    sleeps = []
    for n in range(attempts):
        try:
            return call(), sleeps
        except retry_on as e:
            if n == attempts - 1:
                raise RetryError(f"gave up after {attempts} attempts") from e
            delay = rng.uniform(0, min(cap, base * 2 ** n))
            sleeps.append(round(delay, 4))
            if sleep:
                sleep(delay)


def flaky(fail_times, exc=ConnectionError):
    state = {"n": 0}

    def call():
        state["n"] += 1
        if state["n"] <= fail_times:
            raise exc("down")
        return "ok"
    return call, state


def test_succeeds_after_two_failures():
    call, state = flaky(2)
    result, sleeps = retry(call, rng=random.Random(7))
    assert result == "ok" and state["n"] == 3 and len(sleeps) == 2


def test_backoff_is_capped_and_jittered():
    call, _ = flaky(3)
    _, sleeps = retry(call, attempts=4, base=1.0, cap=1.5, rng=random.Random(1))
    assert all(0 <= s <= 1.5 for s in sleeps)
    assert len(set(sleeps)) == 3  # jitter: not the same delay every time


def test_gives_up():
    call, state = flaky(10)
    try:
        retry(call, attempts=3, rng=random.Random(0))
    except RetryError:
        assert state["n"] == 3
        return
    raise AssertionError("should give up")


def test_does_not_retry_a_client_error():
    call, state = flaky(1, exc=ValueError)
    try:
        retry(call, rng=random.Random(0))
    except ValueError:
        assert state["n"] == 1
        return
    raise AssertionError("ValueError must not be retried")
