import http from "node:http";
const server = http.createServer((req, res) => { res.statusCode = 404; res.end("nope"); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + server.address().port;
try {
  const r = await fetch(url);
  console.log(r.ok, r.status);
} finally {
  server.closeAllConnections();
  server.close();
}
