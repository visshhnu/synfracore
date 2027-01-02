"""py13: keep the newest N log files, delete the rest (dry run by default)."""
import os

# ==== SOLUTION ====
def rotate(folder, keep, pattern_suffix=".log", dry_run=True):
    """Return the sorted list of files that are (or would be) deleted: all files ending in
    pattern_suffix except the `keep` newest by modification time. Never touches other files."""
    if keep < 0:
        raise ValueError("keep must be >= 0")
    files = [os.path.join(folder, f) for f in os.listdir(folder)
             if f.endswith(pattern_suffix) and os.path.isfile(os.path.join(folder, f))]
    files.sort(key=lambda p: (os.path.getmtime(p), p), reverse=True)
    doomed = sorted(os.path.basename(p) for p in files[keep:])
    if not dry_run:
        for name in doomed:
            os.remove(os.path.join(folder, name))
    return doomed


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
