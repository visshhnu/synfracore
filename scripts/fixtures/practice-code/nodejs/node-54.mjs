import { Writable } from "node:stream"; const w = new Writable({ highWaterMark: 2, write(c, e, cb) { setImmediate(cb); } }); console.log(w.write("a"), w.write("b"));
