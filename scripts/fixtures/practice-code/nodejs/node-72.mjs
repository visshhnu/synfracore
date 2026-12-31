import http from "node:http";
const server = http.createServer((req, res) => { res.setHeader("content-type", "text/html"); res.end("<h1>502</h1>"); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + server.address().port;
try {
  try { await (await fetch(url)).json(); } catch (e) { console.log(e.name); }
} finally {
  server.closeAllConnections();
  server.close();
}
