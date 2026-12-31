import http from "node:http";
const server = http.createServer((req, res) => { res.end(new URL(req.url, "http://localhost").searchParams.get("q")); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + server.address().port;
try {
  console.log(JSON.stringify(await (await fetch(url + "/search?q=a+b")).text()));
} finally {
  server.closeAllConnections();
  server.close();
}
