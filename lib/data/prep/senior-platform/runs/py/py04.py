"""py04: find files bigger than a limit under a folder (largest first)."""
import os

# ==== SOLUTION ====
def big_files(root, min_bytes):
    """Return [(relative_path, size)] for regular files >= min_bytes, largest first.
    Symlinks are not followed; unreadable entries are skipped."""
    found = []
    for dirpath, _dirs, files in os.walk(root, followlinks=False):
        for name in files:
            full = os.path.join(dirpath, name)
            try:
                if os.path.islink(full):
                    continue
                size = os.path.getsize(full)
            except OSError:
                continue
            if size >= min_bytes:
                found.append((os.path.relpath(full, root).replace(os.sep, "/"), size))
    return sorted(found, key=lambda t: (-t[1], t[0]))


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
