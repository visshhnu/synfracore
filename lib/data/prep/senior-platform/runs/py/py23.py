"""py23: expand one cron field (minute/hour/...) into the sorted list of values it matches."""

# ==== SOLUTION ====
def expand(field, lo, hi):
    """Support *, a, a-b, */n, a-b/n and comma lists. Raise ValueError on anything outside lo..hi."""
    values = set()
    for part in field.split(","):
        rng, _, step = part.partition("/")
        step = int(step) if step else 1
        if step <= 0:
            raise ValueError(f"bad step in {part!r}")
        if rng == "*":
            start, end = lo, hi
        elif "-" in rng:
            start, end = (int(x) for x in rng.split("-", 1))
        else:
            start = end = int(rng)
            if step != 1:
                end = hi
        if not (lo <= start <= end <= hi):
            raise ValueError(f"{part!r} outside {lo}-{hi}")
        values.update(range(start, end + 1, step))
    return sorted(values)


# ==== TESTS ====
import pytest


def test_forms():
    assert expand("*/15", 0, 59) == [0, 15, 30, 45]
    assert expand("1-5", 0, 6) == [1, 2, 3, 4, 5]
    assert expand("0,12,6", 0, 23) == [0, 6, 12]
    assert expand("10-20/5", 0, 59) == [10, 15, 20]


@pytest.mark.parametrize("bad", ["60", "5-1", "*/0", "x"])
def test_rejects(bad):
    with pytest.raises(ValueError):
        expand(bad, 0, 59)
