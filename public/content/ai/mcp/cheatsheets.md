# Model Context Protocol Quick Reference

```text
# Three roles
Host    -- the application the user interacts with (chat app, IDE assistant)
Client  -- lives inside the host, maintains one connection to one server
Server  -- exposes tools / resources / prompts, wraps a real backend system

# Three things a server can expose
Tool     -- model calls it with arguments, gets a result back (an action)
Resource -- readable data the host pulls in as context (no model call needed)
Prompt   -- a reusable, parameterized prompt template the server offers

# Connection sequence (spec revision 2026-07-28)
1. Client connects to server (starts the process, or calls the HTTP endpoint)
2. No handshake: EVERY request carries its protocol version
   (in _meta; on HTTP also the MCP-Protocol-Version header).
   Client may call server/discover first; an unsupported version gets
   UnsupportedProtocolVersionError (-32022) with the supported list
   (2025-11-25 and earlier used an initialize handshake instead)
3. Client lists what the server actually offers (don't assume!)
4. Model calls tools / host reads resources / prompts get used as needed
5. Results flow back through the client into the model's context

# Transports (how bytes move -- separate from the message protocol itself)
stdio            -- local process; newline-delimited JSON-RPC on stdin/stdout,
                    stdout ONLY for MCP messages, logs go to stderr
Streamable HTTP  -- over a network; server MUST validate Origin, SHOULD bind
                    to 127.0.0.1 when local; no protocol-level sessions
HTTP+SSE         -- deprecated since 2025-03-26, replaced by Streamable HTTP

# Deprecated in 2026-07-28 (still work; earliest removal 2027-07-28)
Sampling -> call the model provider's API directly
Roots    -> pass paths via tool parameters, resource URIs or config
Logging  -> stderr on stdio; OpenTelemetry for observability

# Security checklist before connecting a host to a new server
[ ] Does this server expose only what THIS task needs, or far more?
[ ] Does any exposed tool have real side effects (delete, send, pay)?
[ ] Do consequential tool calls require explicit human confirmation?
[ ] Is this server's connection logged, so "which server enabled this
    call" is answerable after the fact, not guesswork?
[ ] Combined with every OTHER server this host is connected to, what's
    the full capability surface -- not just this one server in isolation?

# Error handling
Tool execution error  -- comes back as a normal, readable result
Protocol-level error   -- malformed request / unsupported capability,
                          breaks the exchange rather than returning a result

# Checked against spec revision 2026-07-28 (modelcontextprotocol.io, read 2026-12-28)
- Re-read the versioning and deprecated-features pages when a new revision ships
- Current role/capability terminology (actively developed protocol)
```
