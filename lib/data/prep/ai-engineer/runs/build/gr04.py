# Mask personal data in tickets before they are logged, embedded or sent to
# a model: e-mail addresses, Indian mobile numbers, and card numbers that
# pass the Luhn check. All values in the practice data are fake.
import json, re

def luhn(digits):
    s, alt = 0, False
    for d in reversed(digits):
        n = int(d) * (2 if alt else 1)
        s += n - 9 if n > 9 else n
        alt = not alt
    return s % 10 == 0

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+")
PHONE = re.compile(r"(\+91[ -]?)?[6-9]\d{4}[ -]?\d{5}\b")
CARD = re.compile(r"\b\d(?:[ -]?\d){12,18}\b")

def redact(text):
    text = EMAIL.sub("[EMAIL]", text)
    text = CARD.sub(lambda m: "[CARD]" if luhn(re.sub(r"\D", "", m.group())) else m.group(), text)
    return PHONE.sub("[PHONE]", text)

tickets = [json.loads(l) for l in open("tickets.jsonl", encoding="utf-8")]
changed = 0
for t in tickets:
    r = redact(t["body"])
    if r != t["body"]:
        changed += 1
        if changed <= 3:
            print(t["ticket_id"], "->", r)
print(f"{changed} of {len(tickets)} ticket bodies had personal data masked")
print("invoice numbers kept:", redact("Invoice INV-2026-4821, card ending 4242"))
