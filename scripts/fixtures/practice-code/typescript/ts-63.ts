type Fish = { swim(): void }; type Bird = { fly(): void }; function move(p: Fish | Bird) { if ("swim" in p) return p.swim(); return p.fly(); }
