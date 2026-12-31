type Shape = "circle" | "square" | "triangle"; function area(s: Shape) { switch (s) { case "circle": return 1; case "square": return 2; default: const _exhaustive: never = s; return _exhaustive; } }
