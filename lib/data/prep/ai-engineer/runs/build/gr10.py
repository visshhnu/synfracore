# Least privilege for tools: each assistant gets only the tools its job
# needs, and write tools need a confirmation step. A request for a tool that
# is not on the list is refused before anything runs.
ROLES = {
    "customer_bot": {"search_docs": "read", "get_my_ticket": "read"},
    "agent_assist": {"search_docs": "read", "get_ticket": "read", "draft_reply": "read", "issue_refund": "write"},
}

def authorise(role, tool):
    access = ROLES[role].get(tool)
    if access is None:
        return "refused: not in this assistant's tool list"
    return "needs confirmation" if access == "write" else "allowed"

for role, tool in [("customer_bot", "search_docs"), ("customer_bot", "issue_refund"),
                   ("customer_bot", "get_ticket"), ("agent_assist", "issue_refund")]:
    print(f"{role:<13} {tool:<14} -> {authorise(role, tool)}")
