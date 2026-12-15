#!/usr/bin/env node
// SynfraCore E1 restore drill — carry ONE local TCP port across a network
// namespace boundary through a Unix socket.
//
// How the drill "disables the network": the restore runs inside
// `unshare -rn` (a new network namespace with nothing but loopback — no
// DNS, no route to the internet). Docker still works there because the
// docker CLI talks to the daemon over a Unix socket. The only TCP that
// must cross is the local database gateway (127.0.0.1:54321) and, for the
// browser check, the app port. This bridge does exactly that and nothing
// else, so any other network use by the restore or the app fails.
//
//   outside: node netns-bridge.mjs unix-to-tcp /tmp/gw.sock 54321      (socket → real port)
//   inside:  node netns-bridge.mjs tcp-to-unix 54321 /tmp/gw.sock      (port in the namespace → socket)
//
// It is a drill tool only; a real offline machine simply has no network.

import net from "node:net";
import { rmSync } from "node:fs";

const [mode, a, b] = process.argv.slice(2);
const pipe = (client, connect) => {
  const upstream = connect();
  client.pipe(upstream).pipe(client);
  const end = () => {
    client.destroy();
    upstream.destroy();
  };
  client.on("error", end);
  upstream.on("error", end);
};

if (mode === "unix-to-tcp" && a && b) {
  rmSync(a, { force: true });
  net.createServer((c) => pipe(c, () => net.connect(Number(b), "127.0.0.1"))).listen(a, () => console.log(`bridge: ${a} → 127.0.0.1:${b}`));
} else if (mode === "tcp-to-unix" && a && b) {
  net.createServer((c) => pipe(c, () => net.connect(b))).listen(Number(a), "127.0.0.1", () => console.log(`bridge: 127.0.0.1:${a} → ${b}`));
} else {
  console.error("usage: netns-bridge.mjs unix-to-tcp <sock> <port> | tcp-to-unix <port> <sock>");
  process.exit(2);
}
