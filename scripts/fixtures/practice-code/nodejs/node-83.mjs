import { parseArgs } from "node:util"; const { values } = parseArgs({ args: ["--port", "8080"], options: { port: { type: "string" } } }); console.log(typeof values.port, values.port + 1);
