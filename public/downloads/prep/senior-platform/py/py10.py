"""py10: an argparse tool with validated choices, --dry-run and exit codes."""
import argparse

# ==== YOUR SOLUTION ====
def build_parser():
    raise NotImplementedError("your code here")

def main(argv, out):
    """Return an exit code: 0 ok, 2 bad arguments (argparse), 3 prod without --yes."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def test_dry_run():
    out = []
    assert main(["api", "--env", "prod", "--dry-run"], out) == 0
    assert out == ["would restart api in prod"]


def test_prod_needs_yes():
    out = []
    assert main(["api", "--env", "prod"], out) == 3


def test_bad_env_is_exit_2(capsys):
    assert main(["api", "--env", "qa"], []) == 2
    assert "invalid choice" in capsys.readouterr().err
