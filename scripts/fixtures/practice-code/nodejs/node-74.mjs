const err = new Error("save failed", { cause: new Error("ECONNRESET") }); console.log(err.message, "<-", err.cause.message);
