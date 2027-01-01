"""cr15: an on-call load report from pager events (CSV)."""
import csv
import io
from collections import Counter
from datetime import datetime


def report(csv_text, workday=(9, 18)):
    """Pages per ISO week, the share outside working hours (local time in the file),
    and the alert names that paged most."""
    rows = list(csv.DictReader(io.StringIO(csv_text)))
    weeks, names, off = Counter(), Counter(), 0
    for r in rows:
        t = datetime.fromisoformat(r["time"])
        weeks[f"{t.isocalendar().year}-W{t.isocalendar().week:02d}"] += 1
        names[r["alert"]] += 1
        if t.weekday() >= 5 or not workday[0] <= t.hour < workday[1]:
            off += 1
    return {"per_week": dict(weeks), "off_hours_share": round(off / len(rows), 2) if rows else 0.0,
            "top": names.most_common(2)}


PAGES = """time,alert
2027-01-04T02:10:00,PaymentsFastBurn
2027-01-04T11:00:00,LedgerDown
2027-01-05T23:40:00,PaymentsFastBurn
2027-01-09T14:00:00,DiskFull
2027-01-12T10:30:00,PaymentsFastBurn
"""


def test_pages_per_week():
    assert report(PAGES)["per_week"] == {"2027-W01": 4, "2027-W02": 1}


def test_off_hours_share_includes_weekends():
    assert report(PAGES)["off_hours_share"] == 0.6  # 02:10, 23:40 and a Saturday


def test_noisiest_alert():
    assert report(PAGES)["top"][0] == ("PaymentsFastBurn", 3)


def test_empty():
    assert report("time,alert\n")["off_hours_share"] == 0.0
