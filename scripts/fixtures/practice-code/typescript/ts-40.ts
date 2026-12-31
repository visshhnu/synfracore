interface P { readonly id: number } const p: P = { id: 1 }; (p as { id: number }).id = 2; console.log(p.id);
