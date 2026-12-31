const p = new Promise((resolve) => { resolve("first"); resolve("second"); }); console.log(await p);
