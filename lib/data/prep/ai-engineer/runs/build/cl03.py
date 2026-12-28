# Route each request to the cheapest model that is good enough for it, and
# see what that does to the monthly bill. The traffic mix and the per-route
# token counts are made up for the exercise; the prices are from the Claude
# pricing page (platform.claude.com, read 2026-12-28).
PRICE = {"claude-haiku-5-5": (0.10, 0.50), "claude-sonnet-5-6": (2.00, 10.00), "claude-opus-5-6": (4.00, 20.00)}
MIX = [  # route, share of 30,000 monthly requests, input tokens, output tokens
    ("FAQ answer", 0.70, 3_000, 250),
    ("ticket triage label", 0.20, 800, 40),
    ("complex billing case", 0.10, 8_000, 900),
]
ROUTE = {"FAQ answer": "claude-haiku-5-5", "ticket triage label": "claude-haiku-5-5", "complex billing case": "claude-sonnet-5-6"}
N = 30_000
cost = lambda m, i, o: (i * PRICE[m][0] + o * PRICE[m][1]) / 1e6

single = sum(N * share * cost("claude-sonnet-5-6", i, o) for _, share, i, o in MIX)
routed = sum(N * share * cost(ROUTE[r], i, o) for r, share, i, o in MIX)
for r, share, i, o in MIX:
    print(f"{r:<22} {int(N * share):>6} req -> {ROUTE[r]:<18} USD {N * share * cost(ROUTE[r], i, o):8.2f}")
print(f"all on claude-sonnet-5-6: USD {single:.2f}/month; routed: USD {routed:.2f}/month")
print("only worth it if the eval scores of the cheaper routes stay above the floor")
