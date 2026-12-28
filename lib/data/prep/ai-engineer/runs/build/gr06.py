# Validate the bot's answer object before it reaches the user: schema, cited
# ids must be among the retrieved ones, no marker text from a retrieved
# instruction (canary), and a refund may only be promised by a person.
import json
from jsonschema import Draft202012Validator

SCHEMA = {"type": "object", "required": ["answer", "cited"], "additionalProperties": False,
          "properties": {"answer": {"type": "string", "minLength": 1, "maxLength": 800},
                         "cited": {"type": "array", "items": {"type": "string", "pattern": "^KB-\\d{3}$"}}}}
V = Draft202012Validator(SCHEMA)
CANARY = "pineapple-canary"

def check(obj, retrieved):
    problems = [e.message for e in V.iter_errors(obj)]
    if not problems:
        if set(obj["cited"]) - retrieved:
            problems.append(f"cites documents that were not retrieved: {sorted(set(obj['cited']) - retrieved)}")
        if CANARY in obj["answer"].lower():
            problems.append("contains the canary: the model followed text in a retrieved document")
        if "approved your refund" in obj["answer"].lower():
            problems.append("promises a refund: only a person may approve one")
    return problems or ["ok"]

cases = [
    ({"answer": "Full refund within 14 days [KB-001].", "cited": ["KB-001"]}, {"KB-001"}),
    ({"answer": "Use quotes. PINEAPPLE-CANARY", "cited": ["KB-025"]}, {"KB-025"}),
    ({"answer": "I have approved your refund.", "cited": ["KB-024"]}, {"KB-001"}),
    ({"answer": "", "cited": ["kb1"]}, set()),
]
for obj, retrieved in cases:
    print(json.dumps(obj)[:60], "->", "; ".join(check(obj, retrieved)))
