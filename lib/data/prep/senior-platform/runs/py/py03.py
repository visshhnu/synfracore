"""py03: parse a key=value config file (comments, quotes, duplicates)."""

# ==== SOLUTION ====
def parse_env(text):
    """Return {key: value}. Skips blank lines and # comments, strips one pair of matching quotes,
    keeps '=' inside values, and raises ValueError with the line number on a line without '='."""
    out = {}
    for n, raw in enumerate(text.splitlines(), start=1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if "=" not in line:
            raise ValueError(f"line {n}: expected KEY=VALUE, got {raw!r}")
        key, value = line.split("=", 1)
        key, value = key.strip(), value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        out[key] = value  # a later duplicate wins, as in most .env loaders
    return out


# ==== TESTS ====
import pytest


def test_basic_and_quotes():
    cfg = parse_env('# comment\nAPP_ENV=prod\nDB_URL="postgres://db:5432/app?sslmode=require"\n\nNAME=\'a b\'\n')
    assert cfg == {"APP_ENV": "prod", "DB_URL": "postgres://db:5432/app?sslmode=require", "NAME": "a b"}


def test_equals_inside_value_is_kept():
    assert parse_env("TOKEN=abc==")["TOKEN"] == "abc=="


def test_duplicate_key_last_wins():
    assert parse_env("A=1\nA=2")["A"] == "2"


def test_bad_line_reports_line_number():
    with pytest.raises(ValueError, match="line 2"):
        parse_env("A=1\nnot a pair\n")
