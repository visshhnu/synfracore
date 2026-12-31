function msg(e: unknown) { return e instanceof Error ? e.message : String(e); } console.log(msg(new Error("boom")), msg(42));
