"""py28: render rows as a Markdown table safe for a PR comment or incident report."""

# ==== YOUR SOLUTION ====
def md_cell(value):
    raise NotImplementedError("your code here")

def md_table(rows, columns, align=None):
    """rows: list of dicts; columns: header order. align: {column: "left"|"right"|"center"}.
    Missing values become empty cells; pipes and newlines are escaped."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def test_table():
    rows = [{"service": "api", "p99_ms": 240}, {"service": "web|edge", "note": "line1\nline2"}]
    assert md_table(rows, ["service", "p99_ms", "note"], {"p99_ms": "right"}) == (
        "| service | p99_ms | note |\n| --- | ---: | --- |\n| api | 240 |  |\n| web\\|edge |  | line1<br>line2 |\n")
