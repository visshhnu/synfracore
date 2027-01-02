"""rc07: a wrapper builds a shell string from user input, so the input can add its own command."""
import subprocess
import sys

CHILD = "import sys; print('name=' + sys.argv[1])"

# ==== BUGGY ====
def greet_buggy(name):
    cmd = f'"{sys.executable}" -c "{CHILD}" {name}'
    return subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout


# ==== SOLUTION ====
def greet(name):
    """Pass an argument list with no shell: the input is one argv entry, never parsed as syntax."""
    return subprocess.run([sys.executable, "-c", CHILD, name], capture_output=True, text=True, check=True).stdout


# ==== TESTS ====
import pytest

HOSTILE = "alice && echo MARKER-SECOND-COMMAND"  # harmless: it only prints a marker


@pytest.mark.parametrize("impl", [
    pytest.param(greet_buggy, marks=pytest.mark.xfail(strict=True, reason="bug: the input ran a second command")),
    greet,
])
def test_input_stays_data(impl):
    out = impl(HOSTILE)
    assert "MARKER-SECOND-COMMAND" not in out.replace("name=" + HOSTILE, "")


def test_normal_name():
    assert greet("alice").strip() == "name=alice"
