"""rc05: a retry log line writes the API token into the logs."""
import logging
import re

log = logging.getLogger("deployer")

# ==== BUGGY ====
def log_retry_buggy(url, headers, attempt):
    log.warning("retry %d for %s headers=%s", attempt, url, headers)


# ==== SOLUTION ====
SENSITIVE_HEADERS = {"authorization", "x-api-key", "cookie"}
SENSITIVE_QUERY = re.compile(r"(?i)([?&](?:token|key|sig|password)=)[^&]*")


def redact_url(url):
    return SENSITIVE_QUERY.sub(r"\1REDACTED", url)


def log_retry(url, headers, attempt):
    """Log the same facts with secrets replaced; header names stay so the log is still useful."""
    safe = {k: ("REDACTED" if k.lower() in SENSITIVE_HEADERS else v) for k, v in headers.items()}
    log.warning("retry %d for %s headers=%s", attempt, redact_url(url), safe)


# ==== TESTS ====
import pytest

FAKE = "tok-EXAMPLE-0000"
URL = f"https://api.example.com/v1/deploy?env=prod&token={FAKE}"
HEADERS = {"Authorization": f"Bearer {FAKE}", "Accept": "application/json"}


@pytest.mark.parametrize("impl", [
    pytest.param(log_retry_buggy, marks=pytest.mark.xfail(strict=True, reason="bug: the token is in the log line")),
    log_retry,
])
def test_no_secret_in_logs(impl, caplog):
    impl(URL, HEADERS, 2)
    assert caplog.records, "a log line was written"
    assert FAKE not in caplog.text


def test_useful_context_kept(caplog):
    log_retry(URL, HEADERS, 3)
    assert "env=prod" in caplog.text and "Accept" in caplog.text and "retry 3" in caplog.text
