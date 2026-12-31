import { mock } from "node:test"; const f = mock.fn((x) => x * 2); f(2); f(3); console.log(f.mock.callCount(), f.mock.calls[1].arguments[0], f.mock.calls[1].result);
