"""cr08: a health checker: run checks concurrently, each with a timeout, and summarise."""
import asyncio


async def run_checks(checks, timeout_s):
    """checks: {name: async fn returning True/False}. Returns {name: 'ok'|'fail'|'timeout'|'error'}."""
    async def one(name, fn):
        try:
            ok = await asyncio.wait_for(fn(), timeout_s)
            return name, "ok" if ok else "fail"
        except asyncio.TimeoutError:
            return name, "timeout"
        except Exception:
            return name, "error"
    return dict(await asyncio.gather(*(one(n, f) for n, f in checks.items())))


def overall(results, critical):
    """'down' if a critical check is not ok, 'degraded' if any other is not ok, else 'up'."""
    if any(results[c] != "ok" for c in critical):
        return "down"
    return "degraded" if any(v != "ok" for v in results.values()) else "up"


def check(result=True, delay=0.0, exc=None):
    async def fn():
        await asyncio.sleep(delay)
        if exc:
            raise exc
        return result
    return fn


def test_all_ok():
    r = asyncio.run(run_checks({"ledger": check(), "cache": check()}, 0.5))
    assert r == {"ledger": "ok", "cache": "ok"} and overall(r, ["ledger"]) == "up"


def test_slow_check_times_out_without_blocking_others():
    r = asyncio.run(run_checks({"ledger": check(delay=1.0), "cache": check()}, 0.05))
    assert r == {"ledger": "timeout", "cache": "ok"}
    assert overall(r, ["ledger"]) == "down"


def test_non_critical_failure_is_degraded():
    r = asyncio.run(run_checks({"ledger": check(), "cache": check(False)}, 0.5))
    assert overall(r, ["ledger"]) == "degraded"


def test_exception_is_an_error_not_a_crash():
    r = asyncio.run(run_checks({"dns": check(exc=OSError("no route"))}, 0.5))
    assert r == {"dns": "error"}
