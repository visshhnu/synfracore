const r = await Promise.allSettled([Promise.resolve(1), Promise.reject(new Error("x"))]); console.log(r.map((s) => s.status).join(" "));
