# Validate a model's structured output before using it. Three replies a
# triage model might return (scripted, not from a real model) are checked
# against the schema the app expects.
import json
from jsonschema import Draft202012Validator

SCHEMA = {
    "type": "object",
    "properties": {
        "category": {"enum": ["refund", "billing", "login", "export", "api", "outage", "sso", "bug", "feature", "account", "privacy"]},
        "priority": {"enum": ["low", "normal", "high", "urgent"]},
        "summary": {"type": "string", "maxLength": 120},
    },
    "required": ["category", "priority", "summary"],
    "additionalProperties": False,
}
validator = Draft202012Validator(SCHEMA)

replies = [
    '{"category": "refund", "priority": "normal", "summary": "Annual plan bought 9 days ago by mistake"}',
    '{"category": "Refund", "priority": "medium", "summary": "Wants money back"}',
    'Sure! Here is the JSON: {"category": "api"}',
]
for i, text in enumerate(replies, 1):
    try:
        data = json.loads(text)
    except json.JSONDecodeError as e:
        print(f"reply {i}: not JSON ({e.msg} at char {e.pos}) -> retry or fail closed")
        continue
    errors = sorted(validator.iter_errors(data), key=lambda e: list(e.path))
    if not errors:
        print(f"reply {i}: valid -> {data['category']}/{data['priority']}")
    for e in errors:
        where = "/".join(map(str, e.path)) or "(root)"
        print(f"reply {i}: invalid at {where}: {e.message}")
