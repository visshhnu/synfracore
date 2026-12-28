# Talk to the helpdesk MCP server over stdio with the official Python SDK:
# discover its tools and resources, call a tool, read a resource. The client
# starts the server as a subprocess (helpdesk_mcp_server.py, in the practice
# files) and sets the organisation the host has signed in.
import asyncio, json, sys
from mcp import Client, StdioServerParameters

server = StdioServerParameters(command=sys.executable, args=["helpdesk_mcp_server.py"], env={"HELPDESK_ORG": "ORG-014"})

async def main():
    async with Client(server) as client:
        tools = await client.list_tools()
        for t in tools.tools:
            print("tool:", t.name, "| params:", sorted(t.input_schema["properties"]), "|", t.description)
        templates = await client.list_resource_templates()
        print("resource templates:", [t.uri_template for t in templates.resource_templates])

        r = await client.call_tool("search_docs", {"query": "export notes formats", "limit": 2})
        print("search_docs ->", json.dumps(r.structured_content))

        doc = await client.read_resource("kb://KB-005")
        print("kb://KB-005 ->", doc.contents[0].text.splitlines()[0])
        try:
            await client.read_resource("kb://KB-024")  # the staff-only runbook
        except Exception as e:
            print("kb://KB-024 ->", type(e).__name__ + ":", e)

asyncio.run(main())
