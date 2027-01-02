"""py04: find files bigger than a limit under a folder (largest first)."""
import os

# ==== YOUR SOLUTION ====
def big_files(root, min_bytes):
    """Return [(relative_path, size)] for regular files >= min_bytes, largest first.
    Symlinks are not followed; unreadable entries are skipped."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def test_finds_and_sorts(tmp_path):
    (tmp_path / "logs").mkdir()
    (tmp_path / "logs" / "a.log").write_bytes(b"x" * 3000)
    (tmp_path / "b.bin").write_bytes(b"x" * 5000)
    (tmp_path / "small.txt").write_bytes(b"x" * 10)
    assert big_files(tmp_path, 1000) == [("b.bin", 5000), ("logs/a.log", 3000)]


def test_nothing_big(tmp_path):
    (tmp_path / "s").write_bytes(b"1")
    assert big_files(tmp_path, 1000) == []
