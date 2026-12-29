# Fixtures for state, a factory for test data: each test says only what
# matters to it, and starts from a clean app.
import os

import httpx
import pytest

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3300")


@pytest.fixture(autouse=True)
def clean_app():
    httpx.post(f"{BASE}/api/test/reset")  # every test starts from the seed data
    yield


@pytest.fixture
def shopper():
    r = httpx.post(f"{BASE}/api/login", json={"email": "ben.k@example.com", "password": "practice-pass-2"})
    with httpx.Client(base_url=BASE, headers={"Authorization": f"Bearer {r.json()['token']}"}) as c:
        yield c


def make_order(client, items=None):
    """Factory: a valid order by default; a test overrides only what it is about."""
    return client.post("/api/orders", json={"items": items or [{"productId": "p01", "qty": 1}]})


def test_default_order_costs_one_notebook(shopper):
    assert make_order(shopper).json()["total"] == 120


def test_two_lines_add_up(shopper):
    body = make_order(shopper, items=[{"productId": "p05", "qty": 2}, {"productId": "p07", "qty": 3}]).json()
    assert body["total"] == 2 * 299 + 3 * 80


def test_an_order_reduces_stock(shopper):
    make_order(shopper, items=[{"productId": "p09", "qty": 2}])
    assert shopper.get("/api/products/p09").json()["stock"] == 4
