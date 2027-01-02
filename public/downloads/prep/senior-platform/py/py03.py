"""py03: parse a key=value config file (comments, quotes, duplicates)."""

# ==== YOUR SOLUTION ====
def parse_env(text):
    """Return {key: value}. Skips blank lines and # comments, strips one pair of matching quotes,
    keeps '=' inside values, and raises ValueError with the line number on a line without '='."""
    raise NotImplementedError("your code here")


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
