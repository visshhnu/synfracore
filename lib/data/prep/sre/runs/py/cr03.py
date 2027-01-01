"""cr03: an SLO calculator: availability, budget, burn rate, budget left."""
from dataclasses import dataclass


@dataclass(frozen=True)
class SloReport:
    availability: float
    budget_failures: int
    failures: int
    budget_left: float  # fraction; below 0 means over budget
    burn_rate: float


def slo_report(good, total, target, window_days=30, elapsed_days=30):
    if not 0 < target < 1:
        raise ValueError("target must be a fraction such as 0.999")
    if total < good or total < 0:
        raise ValueError("good cannot exceed total")
    allowed = round((1 - target) * total, 9)
    failures = total - good
    availability = 1.0 if total == 0 else good / total
    # burn rate: budget spent per unit of window elapsed
    spent = 0.0 if allowed == 0 else failures / allowed
    burn = spent / (elapsed_days / window_days)
    return SloReport(round(availability, 6), int(allowed), failures, round(1 - spent, 6), round(burn, 6))


def test_month_within_budget():
    r = slo_report(good=2_590_000, total=2_592_000, target=0.999)
    assert r.budget_failures == 2592
    assert r.failures == 2000
    assert r.budget_left == round(1 - 2000 / 2592, 6)


def test_halfway_through_the_month_burning_fast():
    r = slo_report(good=1_294_704, total=1_296_000, target=0.999, elapsed_days=15)
    assert r.burn_rate == 2.0  # spent the whole half-month budget twice over


def test_over_budget_is_negative():
    assert slo_report(good=990, total=1000, target=0.999).budget_left == -9.0


def test_rejects_percent_instead_of_fraction():
    try:
        slo_report(good=1, total=1, target=99.9)
    except ValueError:
        return
    raise AssertionError("99.9 must be rejected: use 0.999")
