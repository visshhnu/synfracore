"""py20: fill ${VAR} and ${VAR:-default} placeholders; fail loudly on a missing variable."""
import re

# ==== YOUR SOLUTION ====
class MissingVariable(KeyError):
    pass


def render(template, env):
    """Replace ${NAME} with env[NAME], ${NAME:-x} with env.get(NAME) or x, and $$ with $.
    Collect every missing name and raise MissingVariable listing all of them (sorted)."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
import pytest


def test_render():
    t = "host=${DB_HOST} port=${DB_PORT:-5432} price=$$5"
    assert render(t, {"DB_HOST": "db-1"}) == "host=db-1 port=5432 price=$5"


def test_all_missing_names_reported():
    with pytest.raises(MissingVariable, match="A, B"):
        render("${B} ${A} ${C:-ok}", {})
