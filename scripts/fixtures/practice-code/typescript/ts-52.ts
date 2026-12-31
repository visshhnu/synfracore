type ToArr<T> = T extends any ? T[] : never; const x: ToArr<string | number> = [1, "a"];
