"""py12: read every page of a paginated API (next-page token) with a safety limit."""

# ==== SOLUTION ====
def fetch_all(fetch_page, max_pages=100):
    """fetch_page(token) returns {'items': [...], 'next': token_or_None}.
    Return all items. Raise RuntimeError on a repeated token (a loop) or past max_pages."""
    items, token, seen = [], None, set()
    for _ in range(max_pages):
        page = fetch_page(token)
        items.extend(page.get("items", []))
        token = page.get("next")
        if not token:
            return items
        if token in seen:
            raise RuntimeError(f"pagination loop at token {token!r}")
        seen.add(token)
    raise RuntimeError(f"more than {max_pages} pages")


# ==== TESTS ====
import pytest


def pages(data):
    return lambda token: data[token]


def test_three_pages():
    data = {None: {"items": [1, 2], "next": "b"}, "b": {"items": [3], "next": "c"}, "c": {"items": [4], "next": None}}
    assert fetch_all(pages(data)) == [1, 2, 3, 4]


def test_loop_detected():
    data = {None: {"items": [1], "next": "b"}, "b": {"items": [2], "next": "b"}}
    with pytest.raises(RuntimeError, match="loop"):
        fetch_all(pages(data))


def test_page_limit():
    with pytest.raises(RuntimeError, match="more than 2"):
        fetch_all(lambda t: {"items": [], "next": (t or "") + "x"}, max_pages=2)
