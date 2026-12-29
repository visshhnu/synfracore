# JSON Schema: check the shape of a response, not just one field.
import os

import httpx
from jsonschema import Draft202012Validator

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3300")

PRODUCT = {
    "type": "object",
    "required": ["id", "name", "category", "price", "stock"],
    "additionalProperties": False,
    "properties": {
        "id": {"type": "string", "pattern": "^p[0-9]{2}$"},
        "name": {"type": "string", "minLength": 1},
        "category": {"enum": ["stationery", "home", "games"]},
        "price": {"type": "integer", "minimum": 1},
        "stock": {"type": "integer", "minimum": 0},
    },
}
PRODUCT_LIST = {
    "type": "object",
    "required": ["items", "total"],
    "properties": {"items": {"type": "array", "items": PRODUCT}, "total": {"type": "integer"}},
}
validator = Draft202012Validator(PRODUCT_LIST)


def test_product_list_matches_the_schema():
    body = httpx.get(f"{BASE}/api/products").json()
    assert [e.message for e in validator.iter_errors(body)] == []
    assert body["total"] == len(body["items"])


def test_the_schema_catches_a_price_sent_as_text():
    broken = {"items": [{"id": "p01", "name": "Blue Notebook", "category": "stationery", "price": "120", "stock": 40}], "total": 1}
    assert [e.message for e in validator.iter_errors(broken)] == ["'120' is not of type 'integer'"]


def test_the_schema_catches_an_extra_field():
    broken = {"items": [{"id": "p01", "name": "Blue Notebook", "category": "stationery", "price": 120, "stock": 40, "cost": 60}], "total": 1}
    messages = [e.message for e in validator.iter_errors(broken)]
    assert len(messages) == 1 and "cost" in messages[0]
