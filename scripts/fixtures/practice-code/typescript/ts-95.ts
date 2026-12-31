class A { private x = 1; #y = 2; } const a = new A(); console.log((a as any).x, (a as any).y);
