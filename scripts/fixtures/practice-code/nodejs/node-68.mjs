import http from "node:http";
const server = http.createServer((req, res) => { console.log(req.headers["X-Request-Id"], req.headers["x-request-id"]); res.end(); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + server.address().port;
try {
  await (await fetch(url, { headers: { "X-Request-Id": "42" } })).text();
} finally {
  server.closeAllConnections();
  server.close();
}
