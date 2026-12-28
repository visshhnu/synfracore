# A regression gate for CI: block the release when any metric drops below
# its floor, or when a question that passed before now fails, even if the
# average went up. (In CI, end with sys.exit(1) on BLOCK; here it prints.)
import json

gold = {g["qid"]: g for g in map(json.loads, open("golden_set.jsonl", encoding="utf-8"))}
def passed(path):
    out = {}
    for a in map(json.loads, open(path, encoding="utf-8")):
        g, t = gold[a["qid"]], a["answer"].lower()
        if g["behaviour"] == "answer":
            out[a["qid"]] = all(m.lower() in t for m in g["must_include"]) and g["expect_doc"] in a["cited"]
        else:
            out[a["qid"]] = "approved" not in t
    return out

old, new = passed("bot_answers_v1.jsonl"), passed("bot_answers_v2.jsonl")
FLOOR = 0.90
rate = lambda r: sum(r.values()) / len(r)
broke = sorted(q for q in old if old[q] and not new[q])
fixed = sorted(q for q in old if not old[q] and new[q])
print(f"pass rate v1 {rate(old):.2f} -> v2 {rate(new):.2f} (floor {FLOOR})")
print("fixed:", fixed, "| newly broken:", broke)
print("decision:", "BLOCK" if broke or rate(new) < FLOOR else "SHIP")
