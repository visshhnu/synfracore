"""py28: render rows as a Markdown table safe for a PR comment or incident report."""

# ==== SOLUTION ====
def md_cell(value):
    text = "" if value is None else str(value)
    return text.replace("\\", "\\\\").replace("|", "\\|").replace("\r", "").replace("\n", "<br>")


def md_table(rows, columns, align=None):
    """rows: list of dicts; columns: header order. align: {column: "left"|"right"|"center"}.
    Missing values become empty cells; pipes and newlines are escaped."""
    align = align or {}
    marks = {"left": ":---", "right": "---:", "center": ":---:"}
    out = ["| " + " | ".join(md_cell(c) for c in columns) + " |",
           "| " + " | ".join(marks.get(align.get(c), "---") for c in columns) + " |"]
    for r in rows:
        out.append("| " + " | ".join(md_cell(r.get(c)) for c in columns) + " |")
    return "\n".join(out) + "\n"


# ==== TESTS ====
def test_table():
    rows = [{"service": "api", "p99_ms": 240}, {"service": "web|edge", "note": "line1\nline2"}]
    assert md_table(rows, ["service", "p99_ms", "note"], {"p99_ms": "right"}) == (
        "| service | p99_ms | note |\n| --- | ---: | --- |\n| api | 240 |  |\n| web\\|edge |  | line1<br>line2 |\n")
