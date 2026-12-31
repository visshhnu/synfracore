const dirs = ["up", "down"] as const; type D = (typeof dirs)[number]; const d: D = "left";
