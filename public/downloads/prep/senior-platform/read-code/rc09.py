"""rc09: a "download artifact" helper joins a user path onto a base folder and can read outside it."""
import os
from pathlib import Path

# ==== BUGGY ====
def read_artifact_buggy(base, rel):
    return open(os.path.join(base, rel), encoding="utf-8").read()


# ==== SOLUTION ====
def read_artifact(base, rel):
    """Resolve the final path (following .. and symlinks) and refuse anything not inside base."""
    root = Path(base).resolve()
    target = (root / rel).resolve()
    if not target.is_relative_to(root):
        raise PermissionError(f"outside the artifact folder: {rel}")
    return target.read_text(encoding="utf-8")


# ==== TESTS ====
import pytest


@pytest.fixture
def layout(tmp_path):
    base = tmp_path / "artifacts"
    base.mkdir()
    (base / "build.log").write_text("build ok", encoding="utf-8")
    (tmp_path / "outside.txt").write_text("not yours", encoding="utf-8")
    return base


@pytest.mark.parametrize("impl", [
    pytest.param(read_artifact_buggy, marks=pytest.mark.xfail(strict=True, reason="bug: reads a file outside the base folder")),
    read_artifact,
])
def test_parent_path_refused(impl, layout):
    with pytest.raises(PermissionError):
        impl(layout, os.path.join(os.pardir, "outside.txt"))


def test_absolute_path_refused(layout):
    with pytest.raises(PermissionError):
        read_artifact(layout, str(layout.parent / "outside.txt"))


def test_normal_file(layout):
    assert read_artifact(layout, "build.log") == "build ok"
