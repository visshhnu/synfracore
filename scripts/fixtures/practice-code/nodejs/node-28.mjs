import { EventEmitter } from "node:events"; const e = new EventEmitter(); for (let i = 0; i < 11; i++) e.on("data", () => {}); console.log(e.listenerCount("data"), e.getMaxListeners());
