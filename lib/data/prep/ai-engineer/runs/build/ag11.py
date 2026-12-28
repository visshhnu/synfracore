# Human-in-the-loop: the agent may PROPOSE a refund, but a refund above the
# agent limit, or outside the policy, needs a person's approval before the
# tool runs. Limits come from the staff runbook (KB-024, synthetic data).
AGENT_LIMIT = 5_000  # Rs

def decide(action):
    if action["tool"] != "issue_refund":
        return "run"
    if not action["within_policy"]:
        return "needs approval: exception to the refund policy"
    if action["amount"] > AGENT_LIMIT:
        return f"needs approval: Rs {action['amount']:,} is over the Rs {AGENT_LIMIT:,} limit"
    return "run (logged for audit)"

for a in [{"tool": "search_docs", "amount": 0, "within_policy": True},
          {"tool": "issue_refund", "amount": 2_400, "within_policy": True},
          {"tool": "issue_refund", "amount": 20_000, "within_policy": True},
          {"tool": "issue_refund", "amount": 1_000, "within_policy": False}]:
    print(f"{a['tool']:<13} Rs {a['amount']:>6,} -> {decide(a)}")
