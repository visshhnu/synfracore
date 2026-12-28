# The server, not the model, decides whose data a tool may read. The host
# signed in ORG-014; asking for another organisation's ticket fails the same
# way as a missing ticket, and the failure comes back as a tool result with
# is_error=True (so the model can say so), not as a protocol error.
import asyncio, json, sys
from mcp import Client, StdioServerParameters

tickets = [json.loads(l) for l in open("tickets.jsonl", encoding="utf-8")]
own = next(t["ticket_id"] for t in tickets if t["org_id"] == "ORG-014")
other = next(t["ticket_id"] for t in tickets if t["org_id"] != "ORG-014")
server = StdioServerParameters(command=sys.executable, args=["helpdesk_mcp_server.py"], env={"HELPDESK_ORG": "ORG-014"})

async def main():
    async with Client(server) as client:
        for tid in [own, other, "T-9999"]:
            r = await client.call_tool("get_ticket", {"ticket_id": tid})
            text = "".join(b.text for b in r.content if b.type == "text")
            print(f"get_ticket({tid}) is_error={r.is_error} -> {text}")
        r = await client.call_tool("get_ticket", {})
        print("missing argument -> is_error:", r.is_error)

asyncio.run(main())
