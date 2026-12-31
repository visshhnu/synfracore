type ToArr<T> = [T] extends [any] ? T[] : never; const y: ToArr<string | number> = [1, "a"];
