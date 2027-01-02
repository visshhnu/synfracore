"""py13: keep the newest N log files, delete the rest (dry run by default)."""
import os

# ==== YOUR SOLUTION ====
def rotate(folder, keep, pattern_suffix=".log", dry_run=True):
    """Return the sorted list of files that are (or would be) deleted: all files ending in
    pattern_suffix except the `keep` newest by modification time. Never touches other files."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def make(tmp_path):
    for i, name in enumerate(["app-1.log", "app-2.log", "app-3.log", "notes.txt"]):
        p = tmp_path / name
        p.write_text(name)
        os.utime(p, (1_000_000 + i, 1_000_000 + i))


def test_dry_run_changes_nothing(tmp_path):
    make(tmp_path)
    assert rotate(tmp_path, keep=1) == ["app-1.log", "app-2.log"]
    assert len(list(tmp_path.iterdir())) == 4


def test_real_run_keeps_newest_and_other_files(tmp_path):
    make(tmp_path)
    rotate(tmp_path, keep=1, dry_run=False)
    assert sorted(p.name for p in tmp_path.iterdir()) == ["app-3.log", "notes.txt"]
