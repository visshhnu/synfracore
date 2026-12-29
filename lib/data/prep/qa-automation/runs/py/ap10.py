# BUG-1 through the API: the UI's max="10" is not a server-side rule.
# strict=True: if someone fixes the bug, this test turns red ("XPASS") and
# reminds you to remove the marker.
import os

import httpx
import pytest

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3300")


@pytest.fixture
def auth():
    httpx.post(f"{BASE}/api/test/reset")
    r = httpx.post(f"{BASE}/api/login", json={"email": "asha.r@example.com", "password": "practice-pass-1"})
    return {"Authorization": f"Bearer {r.json()['token']}"}


def order(auth, qty):
    return httpx.post(f"{BASE}/api/orders", headers=auth, json={"items": [{"productId": "p01", "qty": qty}]})


def test_qty_10_is_accepted(auth):
    r = order(auth, 10)
    assert r.is_success
    assert r.json()["items"][0]["qty"] == 10


@pytest.mark.xfail(strict=True, reason="BUG-1: the API accepts qty 11 (spec: 1 to 10)")
def test_qty_11_is_rejected(auth):
    assert order(auth, 11).status_code == 400
