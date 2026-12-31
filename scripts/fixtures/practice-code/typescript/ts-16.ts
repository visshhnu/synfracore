type Unwrap<T> = T extends Array<infer Item> ? Item : T;
const check: Unwrap<Array<number>> = "not a number";
