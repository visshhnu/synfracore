import { Readable } from "node:stream"; let n = 0; for await (const chunk of Readable.from("abc")) n++; console.log(n);
