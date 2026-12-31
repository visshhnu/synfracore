process.on("uncaughtException", (e) => console.log("logged:", e.message)); setTimeout(() => { throw new Error("boom"); }, 0); setTimeout(() => console.log("still running"), 10);
