import http from "node:http";
const server = http.createServer((req, res) => { JSON.parse("{bad"); res.end(); });
server.listen(0, "127.0.0.1", () => { fetch("http://127.0.0.1:" + server.address().port).catch(() => {}); });
