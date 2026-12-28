# Cost per request and per month for one helpdesk answer, from the token
# counts and the per-million-token prices on the Claude pricing page
# (platform.claude.com, read 2026-12-28). Prices change: re-read them.
PRICES = {  # USD per million tokens: input, output, cache read
    "claude-haiku-5-5": (0.10, 0.50, 0.01),   # prompts up to 100K tokens
    "claude-sonnet-5-6": (2.00, 10.00, 0.10),
    "claude-opus-5-6": (4.00, 20.00, 0.20),
}
SYSTEM_AND_DOCS = 6_000   # system prompt + retrieved chunks (same for every request)
QUESTION = 200
OUTPUT = 350
REQUESTS_PER_MONTH = 30_000

def cost(model, cached=False, batch=False):
    inp, out, cache_read = PRICES[model]
    if cached:   # the shared prefix is read from the cache; the question is new
        c = (SYSTEM_AND_DOCS * cache_read + QUESTION * inp + OUTPUT * out) / 1e6
    else:
        c = ((SYSTEM_AND_DOCS + QUESTION) * inp + OUTPUT * out) / 1e6
    return c * (0.5 if batch else 1.0)   # Batch API: 50% off input and output

print(f"{'model':<20}{'per request':>14}{'cached':>12}{'per month':>12}{'cached/month':>14}")
for m in PRICES:
    a, b = cost(m), cost(m, cached=True)
    print(f"{m:<20}{a:>14.6f}{b:>12.6f}{a * REQUESTS_PER_MONTH:>12.2f}{b * REQUESTS_PER_MONTH:>14.2f}")
print("batch, sonnet, no cache, per month:", round(cost("claude-sonnet-5-6", batch=True) * REQUESTS_PER_MONTH, 2))
print("(cache writes cost extra the first time a prefix is stored; ignored here)")
