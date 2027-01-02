"""py26: parse `df -P` output and list filesystems at or above a use threshold."""

# ==== SOLUTION ====
def full_filesystems(df_text, threshold=85):
    """Return [(mount, use_percent)] sorted by use descending then mount. Mount points may contain spaces
    (everything after the 5th column), and the header and blank lines are skipped."""
    rows = []
    for line in df_text.splitlines()[1:]:
        parts = line.split(None, 5)
        if len(parts) < 6:
            continue
        use = int(parts[4].rstrip("%"))
        if use >= threshold:
            rows.append((parts[5], use))
    return sorted(rows, key=lambda r: (-r[1], r[0]))


# ==== TESTS ====
DF = """Filesystem     1024-blocks      Used Available Capacity Mounted on
/dev/sda1         41152736  37037462   4115274      91% /
tmpfs              8192000         0   8192000       0% /dev/shm
/dev/sdb1        103081248  87619060  15462188      85% /var/lib/data
/dev/sdc1          1000000    990000     10000      99% /mnt/backup disk

"""


def test_threshold_and_spaces_in_mount():
    assert full_filesystems(DF) == [("/mnt/backup disk", 99), ("/", 91), ("/var/lib/data", 85)]


def test_nothing_over():
    assert full_filesystems(DF, threshold=100) == []
