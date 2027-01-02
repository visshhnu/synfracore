"""py20: fill ${VAR} and ${VAR:-default} placeholders; fail loudly on a missing variable."""
import re

# ==== SOLUTION ====
PLACEHOLDER = re.compile(r"\$\{([A-Z_][A-Z0-9_]*)(?::-([^}]*))?\}|\$\$")


class MissingVariable(KeyError):
    pass


def render(template, env):
    """Replace ${NAME} with env[NAME], ${NAME:-x} with env.get(NAME) or x, and $$ with $.
    Collect every missing name and raise MissingVariable listing all of them (sorted)."""
    missing = set()

    def sub(m):
        if m.group(0) == "$$":
            return "$"
        name, default = m.group(1), m.group(2)
        if env.get(name):
            return env[name]
        if default is not None:
            return default
        missing.add(name)
        return ""

    out = PLACEHOLDER.sub(sub, template)
    if missing:
        raise MissingVariable(", ".join(sorted(missing)))
    return out


# ==== TESTS ====
import pytest


def test_render():
    t = "host=${DB_HOST} port=${DB_PORT:-5432} price=$$5"
    assert render(t, {"DB_HOST": "db-1"}) == "host=db-1 port=5432 price=$5"


def test_all_missing_names_reported():
    with pytest.raises(MissingVariable, match="A, B"):
        render("${B} ${A} ${C:-ok}", {})
