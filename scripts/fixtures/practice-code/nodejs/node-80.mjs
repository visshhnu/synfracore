async function call() { throw new Error("down"); }
async function a() { try { return await call(); } catch { return "caught"; } }
async function b() { try { return call(); } catch { return "caught"; } }
console.log(await a());
try { await b(); } catch (e) { console.log("escaped:", e.message); }
