# pytest + httpx: a client fixture and three checks on the product list.
import os

import httpx
import pytest

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3300")


@pytest.fixture
def client():
    with httpx.Client(base_url=BASE, timeout=5) as c:
        yield c


def test_price_sort_is_ascending(client):
    r = client.get("/api/products", params={"sort": "price_asc"})
    assert r.status_code == 200
    prices = [p["price"] for p in r.json()["items"]]
    assert prices == sorted(prices)


def test_category_filter_returns_only_that_category(client):
    items = client.get("/api/products", params={"category": "games"}).json()["items"]
    assert items, "the filter should not return an empty list"
    assert {p["category"] for p in items} == {"games"}


def test_search_ignores_case(client):
    items = client.get("/api/products", params={"q": "NOTE"}).json()["items"]
    assert [p["name"] for p in items] == ["Blue Notebook", "Sticky Notes"]
