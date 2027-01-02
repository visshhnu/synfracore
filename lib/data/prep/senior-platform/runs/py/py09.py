"""py09: run a command safely: list arguments, a timeout, captured output, clear errors."""
import subprocess
import sys

# ==== SOLUTION ====
def run(cmd, timeout=10):
    """Run cmd (a list, never a shell string). Return (exit_code, stdout, stderr).
    A missing program returns (127, '', message); a timeout returns (124, partial_stdout, 'timeout')."""
    if isinstance(cmd, str):
        raise TypeError("pass a list of arguments, not a shell string")
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except FileNotFoundError as e:
        return 127, "", str(e)
    except subprocess.TimeoutExpired as e:
        out = e.stdout.decode() if isinstance(e.stdout, bytes) else (e.stdout or "")
        return 124, out, "timeout"
    return p.returncode, p.stdout, p.stderr


# ==== TESTS ====
import pytest

PY = sys.executable


def test_success_and_output():
    code, out, _err = run([PY, "-c", "print('ok')"])
    assert (code, out.strip()) == (0, "ok")


def test_nonzero_exit_is_returned_not_raised():
    code, _out, err = run([PY, "-c", "import sys; sys.stderr.write('boom'); sys.exit(3)"])
    assert (code, err) == (3, "boom")


def test_timeout():
    code, _out, err = run([PY, "-c", "import time; time.sleep(5)"], timeout=0.5)
    assert (code, err) == (124, "timeout")


def test_missing_program():
    assert run(["definitely-not-a-real-program-xyz"])[0] == 127


def test_shell_string_refused():
    with pytest.raises(TypeError):
        run("ls -l")
