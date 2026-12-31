const results = []; for (const n of [3, 1, 2]) { results.push(await Promise.resolve(n * 10)); } console.log(results.join(","));
