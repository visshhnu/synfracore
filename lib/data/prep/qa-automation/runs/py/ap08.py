# One test function, many cases: pytest.mark.parametrize with readable ids.
import os

import httpx
import pytest

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3300")


@pytest.mark.parametrize(
    "params, status, count",
    [
        ({}, 200, 12),
        ({"sort": "price_desc"}, 200, 12),
        ({"category": "home"}, 200, 4),
        ({"q": "set"}, 200, 2),
        ({"category": "toys"}, 200, 0),
        ({"sort": "random"}, 400, None),
    ],
    ids=["all", "sorted-desc", "one-category", "search", "unknown-category", "bad-sort"],
)
def test_product_list(params, status, count):
    r = httpx.get(f"{BASE}/api/products", params=params)
    assert r.status_code == status
    if count is not None:
        assert r.json()["total"] == count
