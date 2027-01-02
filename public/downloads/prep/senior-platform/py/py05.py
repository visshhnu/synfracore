"""py05: monthly cloud cost per team from a CSV export."""
import csv
import io
from decimal import Decimal

# ==== YOUR SOLUTION ====
def cost_by_team(csv_text):
    """Sum the `cost` column per `team` (Decimal, not float). A missing team is 'untagged'.
    Return [(team, total)] sorted by total, highest first."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
CSV = """date,service,team,cost
2027-01-01,"compute, spot",payments,10.10
2027-01-01,storage,,0.20
2027-01-02,compute,payments,0.20
2027-01-02,db,alarms,7.00
"""


def test_totals_sorted():
    assert cost_by_team(CSV) == [("payments", Decimal("10.30")), ("alarms", Decimal("7.00")), ("untagged", Decimal("0.20"))]


def test_quoted_comma_in_a_field_is_one_field():
    assert dict(cost_by_team(CSV))["payments"] == Decimal("10.30")


def test_decimal_not_float():
    assert str(dict(cost_by_team("team,cost\na,0.1\na,0.2\n"))["a"]) == "0.3"
