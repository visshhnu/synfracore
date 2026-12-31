import { Readable } from "node:stream"; let sum = 0; for await (const x of Readable.from([1, 2, 3])) sum += x; console.log(sum);
