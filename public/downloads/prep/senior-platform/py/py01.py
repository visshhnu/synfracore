"""py01: count ERROR lines per service in a log file."""
import re
from collections import Counter

# ==== YOUR SOLUTION ====
def errors_per_service(path):
    """Return a Counter {service: number of ERROR lines}. Lines that don't match are skipped."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
LOG = """2027-01-02T10:00:01Z INFO [billing] started
2027-01-02T10:00:02Z ERROR [billing] db timeout
2027-01-02T10:00:03Z ERROR [alarms] queue full
2027-01-02T10:00:04Z WARN [billing] slow query
garbage line without a level
2027-01-02T10:00:05Z ERROR [billing] db timeout
"""


def test_counts_errors_per_service(tmp_path):
    p = tmp_path / "app.log"
    p.write_text(LOG, encoding="utf-8")
    assert errors_per_service(p) == Counter({"billing": 2, "alarms": 1})


def test_empty_file(tmp_path):
    p = tmp_path / "empty.log"
    p.write_text("", encoding="utf-8")
    assert errors_per_service(p) == Counter()


def test_bad_bytes_do_not_crash(tmp_path):
    p = tmp_path / "bin.log"
    p.write_bytes(b"2027-01-02T10:00:01Z ERROR [x] \xff\xfe broken utf-8\n")
    assert errors_per_service(p) == Counter({"x": 1})
