function f(x: string | undefined) { if (x) { [1].forEach(() => x.length); } x = undefined; }
