import http from "node:http";
const server = http.createServer((req, res) => { res.write("a"); try { res.setHeader("x-trace", "1"); } catch (e) { console.log(e.code); } res.end(); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + server.address().port;
try {
  await (await fetch(url)).text();
} finally {
  server.closeAllConnections();
  server.close();
}
