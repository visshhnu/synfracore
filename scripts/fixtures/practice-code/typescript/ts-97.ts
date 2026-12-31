class Counter { n = 1; get() { return this.n; } } const g = new Counter().get; try { g(); } catch (e) { console.log((e as Error).constructor.name); }
