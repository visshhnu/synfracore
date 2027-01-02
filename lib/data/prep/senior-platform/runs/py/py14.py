"""py14: certificate expiry report from (host, notAfter) pairs, in UTC."""
from datetime import datetime, timezone

# ==== SOLUTION ====
FMT = "%b %d %H:%M:%S %Y %Z"  # the notAfter format `openssl x509 -enddate` prints, e.g. "Mar  1 12:00:00 2027 GMT"


def expiry_report(certs, now, warn_days=30):
    """certs: [(host, not_after_string)]; now: an aware UTC datetime.
    Return [(host, days_left, status)] sorted by days_left; status is EXPIRED, WARN or OK."""
    rows = []
    for host, not_after in certs:
        end = datetime.strptime(" ".join(not_after.split()), FMT).replace(tzinfo=timezone.utc)
        days = (end - now).days
        status = "EXPIRED" if days < 0 else "WARN" if days < warn_days else "OK"
        rows.append((host, days, status))
    return sorted(rows, key=lambda r: (r[1], r[0]))


# ==== TESTS ====
NOW = datetime(2027, 1, 2, tzinfo=timezone.utc)


def test_report():
    certs = [("api.example.com", "Mar  1 12:00:00 2027 GMT"), ("old.example.com", "Dec 31 00:00:00 2026 GMT"),
             ("soon.example.com", "Jan 20 00:00:00 2027 GMT")]
    assert expiry_report(certs, NOW) == [("old.example.com", -2, "EXPIRED"), ("soon.example.com", 18, "WARN"), ("api.example.com", 58, "OK")]


def test_double_space_in_day_is_handled():
    assert expiry_report([("a", "Feb  5 00:00:00 2027 GMT")], NOW)[0][1] == 34
