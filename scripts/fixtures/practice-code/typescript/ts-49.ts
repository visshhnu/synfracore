function mk() { return { id: 1, ok: true }; } type M = ReturnType<typeof mk>; const m: M = { id: 1 };
