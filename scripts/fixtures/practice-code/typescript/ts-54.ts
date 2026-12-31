type E = Exclude<"a" | "b" | "c", "a">; type Same<X, Y> = [X] extends [Y] ? ([Y] extends [X] ? true : false) : false; const proof: Same<E, "b" | "c"> = true;
