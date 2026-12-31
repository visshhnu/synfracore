import { pipeline } from "node:stream/promises";
import { Readable, Transform, Writable } from "node:stream";
const src = Readable.from(["a", "b"]);
const t = new Transform({ transform(c, e, cb) { cb(new Error("bad chunk")); } });
const dest = new Writable({ write(c, e, cb) { cb(); } });
try { await pipeline(src, t, dest); } catch (e) { console.log(e.message, src.destroyed, dest.destroyed); }
