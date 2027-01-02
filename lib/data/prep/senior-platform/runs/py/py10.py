"""py10: an argparse tool with validated choices, --dry-run and exit codes."""
import argparse

# ==== SOLUTION ====
def build_parser():
    p = argparse.ArgumentParser(prog="restart-app", description="Restart one app in one environment.")
    p.add_argument("app")
    p.add_argument("--env", choices=["dev", "staging", "prod"], required=True)
    p.add_argument("--dry-run", action="store_true", help="print what would happen, change nothing")
    p.add_argument("--yes", action="store_true", help="required for prod")
    return p


def main(argv, out):
    """Return an exit code: 0 ok, 2 bad arguments (argparse), 3 prod without --yes."""
    try:
        args = build_parser().parse_args(argv)
    except SystemExit as e:
        return int(e.code)
    if args.env == "prod" and not args.yes and not args.dry_run:
        out.append("refusing to restart in prod without --yes")
        return 3
    verb = "would restart" if args.dry_run else "restarting"
    out.append(f"{verb} {args.app} in {args.env}")
    return 0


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
