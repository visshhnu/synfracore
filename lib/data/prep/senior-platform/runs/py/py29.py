"""py29: run many health checks in parallel with a per-check timeout and a stable report."""
import concurrent.futures as cf

# ==== SOLUTION ====
def run_checks(checks, timeout_s=1.0, workers=8):
    """checks: {name: zero-arg callable returning True/False}. Return {name: "ok"|"fail"|"error: <Type>"|"timeout"}.
    One slow or crashing check must not hide the others. The pool is not waited on for stragglers."""
    results = {}
    pool = cf.ThreadPoolExecutor(max_workers=workers)
    try:
        futures = {name: pool.submit(fn) for name, fn in checks.items()}
        for name, fut in futures.items():
            try:
                results[name] = "ok" if fut.result(timeout=timeout_s) else "fail"
            except cf.TimeoutError:
                results[name] = "timeout"
            except Exception as e:  # report the check's own failure, keep going
                results[name] = f"error: {type(e).__name__}"
    finally:
        pool.shutdown(wait=False, cancel_futures=True)
    return dict(sorted(results.items()))


# ==== TESTS ====
import threading

release = threading.Event()


def test_mixed_results():
    def slow():
        release.wait(5)
        return True

    def boom():
        raise ConnectionError("refused")

    try:
        got = run_checks({"db": lambda: True, "cache": lambda: False, "queue": slow, "dns": boom}, timeout_s=0.3)
    finally:
        release.set()
    assert got == {"cache": "fail", "db": "ok", "dns": "error: ConnectionError", "queue": "timeout"}
