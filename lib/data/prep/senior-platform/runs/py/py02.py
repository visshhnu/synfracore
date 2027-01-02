"""py02: top N client IPs from an access log, ties broken by IP."""
from collections import Counter

# ==== SOLUTION ====
def top_ips(lines, n=3):
    """Return [(ip, count)] for the n busiest IPs (first field), most requests first, ties by IP."""
    counts = Counter(line.split(maxsplit=1)[0] for line in lines if line.strip())
    return sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[:n]


# ==== TESTS ====
LINES = [
    "10.0.0.5 - - [02/Jan/2027:10:00:01 +0000] \"GET / HTTP/1.1\" 200 512",
    "10.0.0.7 - - [02/Jan/2027:10:00:02 +0000] \"GET /a HTTP/1.1\" 200 100",
    "10.0.0.5 - - [02/Jan/2027:10:00:03 +0000] \"GET /b HTTP/1.1\" 404 0",
    "10.0.0.9 - - [02/Jan/2027:10:00:04 +0000] \"GET /c HTTP/1.1\" 200 10",
    "10.0.0.7 - - [02/Jan/2027:10:00:05 +0000] \"GET /d HTTP/1.1\" 500 0",
    "",
]


def test_top_two():
    assert top_ips(LINES, 2) == [("10.0.0.5", 2), ("10.0.0.7", 2)]


def test_ties_are_sorted_by_ip_not_by_first_seen():
    assert top_ips(LINES, 3)[2] == ("10.0.0.9", 1)


def test_blank_lines_ignored():
    assert top_ips(["", "   "]) == []
