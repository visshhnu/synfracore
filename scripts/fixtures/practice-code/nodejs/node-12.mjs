async function save() { throw new Error("db down"); }
try { save(); } catch { console.log("caught by try/catch"); }
process.on("unhandledRejection", (e) => console.log("unhandled:", e.message));
