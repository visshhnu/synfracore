function f(x: string | number) { switch (true) { case typeof x === "string": return x.toUpperCase(); default: return x.toFixed(); } }
