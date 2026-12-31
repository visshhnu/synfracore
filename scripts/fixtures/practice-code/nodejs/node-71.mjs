import http from "node:http";
const s = http.createServer();
console.log(s.keepAliveTimeout, s.headersTimeout, s.requestTimeout);
