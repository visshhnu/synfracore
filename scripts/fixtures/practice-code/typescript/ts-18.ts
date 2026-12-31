type EventName<T extends string> = `on${Capitalize<T>}`;
const check: EventName<"click"> = "wrong";
