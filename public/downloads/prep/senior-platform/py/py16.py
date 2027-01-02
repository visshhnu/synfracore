"""py16: render metrics as Prometheus text exposition (HELP, TYPE, escaped labels)."""

# ==== YOUR SOLUTION ====
def esc(v):
    raise NotImplementedError("your code here")

def render(metrics):
    """metrics: [(name, type, help, [(labels_dict, value)])]. Return the exposition text,
    labels sorted by key so the output is stable, ending with a newline."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def test_render():
    text = render([("backup_last_success_timestamp_seconds", "gauge", "Last good backup.", [({"db": "ledger"}, 1735819200)]),
                   ("jobs_total", "counter", "Jobs run.", [({}, 4)])])
    assert text == ("# HELP backup_last_success_timestamp_seconds Last good backup.\n"
                    "# TYPE backup_last_success_timestamp_seconds gauge\n"
                    'backup_last_success_timestamp_seconds{db="ledger"} 1735819200\n'
                    "# HELP jobs_total Jobs run.\n# TYPE jobs_total counter\njobs_total 4\n")


def test_escaping():
    assert 'path="C:\\\\tmp \\"x\\""' in render([("m", "gauge", "h", [({"path": 'C:\\tmp "x"'}, 1)])])
