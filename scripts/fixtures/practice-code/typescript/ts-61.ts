function assertStr(v: unknown): asserts v is string { if (typeof v !== "string") throw new Error("not a string"); } const v: unknown = "ok"; assertStr(v); v.toUpperCase();
