function get<T, K extends keyof T>(o: T, k: K) { return o[k]; } get({ a: 1 }, "b");
