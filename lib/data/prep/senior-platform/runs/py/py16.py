"""py16: render metrics as Prometheus text exposition (HELP, TYPE, escaped labels)."""

# ==== SOLUTION ====
def esc(v):
    return str(v).replace("\\", "\\\\").replace("\n", "\\n").replace('"', '\\"')


def render(metrics):
    """metrics: [(name, type, help, [(labels_dict, value)])]. Return the exposition text,
    labels sorted by key so the output is stable, ending with a newline."""
    lines = []
    for name, mtype, help_text, samples in metrics:
        lines.append(f"# HELP {name} {help_text}")
        lines.append(f"# TYPE {name} {mtype}")
        for labels, value in samples:
            lab = ",".join(f'{k}="{esc(v)}"' for k, v in sorted(labels.items()))
            lines.append(f"{name}{{{lab}}} {value}" if lab else f"{name} {value}")
    return "\n".join(lines) + "\n"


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
