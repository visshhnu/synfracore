"""py22: pick the latest stable semantic version from a list of tags."""
import re

# ==== YOUR SOLUTION ====
def latest_stable(tags):
    """Return the highest tag that is valid semver without a pre-release part, or None.
    Compare numerically (1.10.0 > 1.9.0), ignore build metadata and non-semver tags."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
def test_numeric_not_string_order():
    assert latest_stable(["1.9.0", "1.10.0", "1.2.11"]) == "1.10.0"


def test_prereleases_and_junk_skipped():
    assert latest_stable(["v2.0.0-rc.1", "latest", "v1.4.2", "1.4.2+build.7", "main"]) == "v1.4.2"


def test_none_when_no_stable():
    assert latest_stable(["2.0.0-beta", "nightly"]) is None
