"""py30: summarise `terraform show -json plan.out` and block deletes of protected resources."""
import json

# ==== YOUR SOLUTION ====
def summarise_plan(plan_json, protected_types=("aws_db_instance", "aws_s3_bucket", "azurerm_key_vault")):
    """Return {"create": n, "update": n, "delete": n, "replace": n, "blocked": [addresses]}.
    A change with actions ["delete","create"] or ["create","delete"] is a replace (and still destroys);
    a no-op or read is not counted. blocked lists protected resources that would be destroyed."""
    raise NotImplementedError("your code here")


# ==== TESTS ====
PLAN = json.dumps({"format_version": "1.2", "resource_changes": [
    {"address": "aws_instance.web", "type": "aws_instance", "change": {"actions": ["update"]}},
    {"address": "aws_db_instance.ledger", "type": "aws_db_instance", "change": {"actions": ["delete", "create"]}},
    {"address": "aws_s3_bucket.logs", "type": "aws_s3_bucket", "change": {"actions": ["no-op"]}},
    {"address": "aws_security_group.app", "type": "aws_security_group", "change": {"actions": ["create"]}},
    {"address": "aws_s3_bucket.old", "type": "aws_s3_bucket", "change": {"actions": ["delete"]}},
]})


def test_summary():
    assert summarise_plan(PLAN) == {"create": 1, "update": 1, "delete": 1, "replace": 1,
                                    "blocked": ["aws_db_instance.ledger", "aws_s3_bucket.old"]}


def test_empty_plan():
    assert summarise_plan('{"format_version": "1.2"}')["blocked"] == []
