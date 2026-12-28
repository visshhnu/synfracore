# Model Context Protocol — Fundamentals

## The three building blocks, concretely

A **tool** is defined with a name, a description (which the model reads to decide when to use it), and an input schema describing its expected arguments. Calling it returns a result the model can read and act on.

```text
tool: "search_tickets"
description: "Search the support ticket system by keyword and status"
input schema: { query: string, status?: "open" | "closed" }
```

A **resource** is identified by a URI and has a content type — a specific file, a database record, a configuration value. The host can read a resource and include its content as context, without the model ever "calling" anything.

```text
resource uri: "tickets://12345"
content: the full text/data of ticket #12345
```

A **prompt** is a reusable, parameterized template a server offers — "summarize this ticket in plain language," filled in with specific arguments at request time, so the same well-tested prompt gets reused consistently instead of every caller writing a slightly different version from scratch.

## Why servers are typically scoped narrow, not wide

A server could technically expose every operation a system supports — but a server wrapping a ticketing system that exposes create, update, delete, and bulk-export operations hands a connected model far more capability than a task that only needed to look up ticket status. Narrower servers, each scoped to a specific use case, are easier to reason about and far easier to audit than one maximal server exposing everything a backend system can do.

```conceptgrid
{
  "boxes": [
    { "title": "One maximal server", "description": "Exposes everything a backend can do. Hard to audit what a connected model actually has access to", "color": "amber" },
    { "title": "Several narrow servers", "description": "Each scoped to one use case. What's exposed to a given task is immediately clear from which server it's connected to", "color": "blue" }
  ]
}
```

## How client and server agree on a protocol version

In the current specification revision, **2026-07-28** (modelcontextprotocol.io, read 2026-12-28), there is no opening handshake. Every request carries the protocol version it uses, in the request's `_meta` and, over HTTP, in an `MCP-Protocol-Version` header. The server accepts or rejects each request on its own. A client may first call `server/discover` to learn which versions and capabilities a server offers. If it sends a version the server doesn't support, the server answers with an `UnsupportedProtocolVersionError` (code -32022) that lists the versions it does support, and the client retries with one of them.

Older revisions (2025-11-25 and earlier) worked differently: client and server exchanged an `initialize` request and response before anything else. You will still meet that pattern in older servers, SDK versions and tutorials, so check which revision a server implements.

Either way, the rule for the client is the same: ask the server what it actually offers (`tools/list` and friends) instead of assuming.

## Transport: how the bytes actually move

MCP defines the message protocol (what gets said), separately from the transport (how it physically travels between host and server). The 2026-07-28 revision defines two standard transports:

- **stdio:** the host starts the server as a local process. They exchange newline-delimited JSON-RPC messages over standard input and output. The server must write nothing to stdout except MCP messages; logs go to stderr. A stray `print()` to stdout breaks the connection.
- **Streamable HTTP:** for a server reachable over a network. The server must validate the `Origin` header (to block DNS-rebinding attacks) and, when it runs locally, should listen only on 127.0.0.1. This revision has no protocol-level sessions.

The older HTTP+SSE transport has been deprecated since revision 2025-03-26 in favour of Streamable HTTP. A server implementation generally supports one or more transports without changing what tools/resources/prompts it exposes — the transport is a plumbing detail, not something that changes the protocol-level conversation itself.

## A worked example: one tool call, start to finish

```text
1. Client asks server: what tools do you have? (discovery)
2. Server responds: "search_tickets", "get_ticket", ... (with schemas)
3. Model decides to call "search_tickets" with { query: "login failure" }
4. Client sends that call to the server
5. Server executes the real lookup against the ticketing system
6. Server returns matching tickets as the tool's result
7. Client hands that result back to the model as context
8. Model continues reasoning with the new information
```

**Try it:** Sketch the same eight-step sequence for a tool you can imagine wanting an AI assistant to use in your own work — maybe looking up a customer record, or checking a deployment's status. Write out what the tool's input schema would need to contain for the model to call it correctly, and think about whether that tool should have any side effects at all, or stay strictly read-only.
