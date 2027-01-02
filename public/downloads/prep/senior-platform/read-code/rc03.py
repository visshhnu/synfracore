"""rc03: a health probe with no timeout hangs forever on a server that accepts and never replies."""
import socket

# ==== BUGGY ====
def probe_buggy(host, port):
    s = socket.create_connection((host, port))
    s.sendall(b"PING\n")
    return s.recv(16)


# ==== SOLUTION ====
def probe(host, port, timeout_s=1.0):
    """The fix: one timeout covers connect and every recv; a silent server raises TimeoutError."""
    with socket.create_connection((host, port), timeout=timeout_s) as s:
        s.sendall(b"PING\n")
        return s.recv(16)


# ==== TESTS ====
import threading

import pytest


@pytest.fixture
def silent_server():
    srv = socket.socket()
    srv.bind(("127.0.0.1", 0))
    srv.listen()
    conns = []
    stop = threading.Event()

    def accept():
        srv.settimeout(0.1)
        while not stop.is_set():
            try:
                conns.append(srv.accept()[0])  # accept, then say nothing
            except OSError:
                pass

    t = threading.Thread(target=accept, daemon=True)
    t.start()
    yield srv.getsockname()
    stop.set()
    t.join()
    for c in conns:
        c.close()
    srv.close()


def finishes_within(fn, seconds):
    box = {}

    def run():
        try:
            box["value"] = fn()
        except Exception as e:
            box["error"] = e

    t = threading.Thread(target=run, daemon=True)
    t.start()
    t.join(seconds)
    return not t.is_alive(), box


@pytest.mark.xfail(strict=True, reason="bug: no timeout, the call is still blocked after 2 s")
def test_buggy_probe_gives_up(silent_server):
    done, _ = finishes_within(lambda: probe_buggy(*silent_server), 2.0)
    assert done


def test_fixed_probe_gives_up(silent_server):
    done, box = finishes_within(lambda: probe(*silent_server, timeout_s=0.5), 2.0)
    assert done and isinstance(box.get("error"), TimeoutError)
