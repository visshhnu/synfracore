import { EventEmitter } from "node:events"; const e = new EventEmitter(); e.on("x", () => console.log("a")); e.emit("x"); console.log("b");
