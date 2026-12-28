"""SynfraCore Helpdesk MCP server (synthetic data, practice only).

Run by an MCP host over stdio:  python helpdesk_mcp_server.py
The host sets HELPDESK_ORG (the signed-in customer's organisation). The
model never chooses the organisation: tools read it from the environment,
so a tool call cannot reach another customer's tickets. Expected failures
raise ToolError / ResourceNotFoundError, whose message reaches the client;
any other exception is reported only as "Error executing tool <name>".
"""
import json
import os
import sys
from pathlib import Path

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ResourceNotFoundError, ToolError

HERE = Path(__file__).parent
ORG = os.environ.get("HELPDESK_ORG", "")
DOCS = {d["id"]: d for d in map(json.loads, (HERE / "helpdesk_docs.jsonl").read_text(encoding="utf-8").splitlines())}
TICKETS = [json.loads(l) for l in (HERE / "tickets.jsonl").read_text(encoding="utf-8").splitlines()]

mcp = MCPServer("synfracore-helpdesk")


@mcp.tool()
def search_docs(query: str, limit: int = 3) -> list[dict]:
    """Search the public help-centre documents (current versions only) by keyword."""
    words = {w for w in query.lower().split() if len(w) > 2}
    scored = []
    for d in DOCS.values():
        if d["audience"] != "public" or d["status"] != "current":
            continue
        text = (d["title"] + " " + d["text"]).lower()
        score = sum(text.count(w) for w in words)
        if score:
            scored.append((score, d["id"], d["title"]))
    scored.sort(key=lambda s: (-s[0], s[1]))
    return [{"id": i, "title": t, "score": s} for s, i, t in scored[: max(1, min(limit, 5))]]


@mcp.tool()
def get_ticket(ticket_id: str) -> dict:
    """Read one support ticket of the signed-in customer's organisation."""
    for t in TICKETS:
        if t["ticket_id"] == ticket_id:
            if t["org_id"] != ORG:
                # Same message as a missing ticket: do not reveal that it exists.
                raise ToolError(f"ticket {ticket_id} not found")
            return {k: t[k] for k in ("ticket_id", "subject", "plan", "created")}
    raise ToolError(f"ticket {ticket_id} not found")


@mcp.resource("kb://{doc_id}")
def read_doc(doc_id: str) -> str:
    """One public help-centre document as Markdown."""
    d = DOCS.get(doc_id)
    if not d or d["audience"] != "public":
        raise ResourceNotFoundError(f"document {doc_id} not found")
    return d["text"]


if __name__ == "__main__":
    print(f"helpdesk server starting for {ORG or 'no organisation'}", file=sys.stderr)
    mcp.run("stdio")
