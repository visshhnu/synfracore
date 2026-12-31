Promise.resolve().then(() => console.log("then")); queueMicrotask(() => console.log("micro")); process.nextTick(() => console.log("tick"));
