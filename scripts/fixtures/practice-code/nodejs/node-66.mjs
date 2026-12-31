import http from "node:http";
const server = http.createServer((req, res) => { res.write("partial"); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + server.address().port;
try {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(300) });
    await r.text();
  } catch (e) {
    console.log(e.name);
  }
} finally {
  server.closeAllConnections();
  server.close();
}
