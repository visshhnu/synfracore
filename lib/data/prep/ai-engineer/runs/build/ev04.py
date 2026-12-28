# Score two bot versions on the golden set with three cheap, exact checks:
# the answer contains the must-include facts, it cites the expected document,
# and it declines or hands over when it should. No model judges anything.
import json

gold = {g["qid"]: g for g in map(json.loads, open("golden_set.jsonl", encoding="utf-8"))}
HANDOVER = ("passed your request to a person", "billing lead")
DECLINE = ("can't", "cannot", "only help with")

def score(path):
    res = {"facts": 0, "citation": 0, "behaviour": 0}
    fails = []
    for a in map(json.loads, open(path, encoding="utf-8")):
        g, text = gold[a["qid"]], a["answer"].lower()
        if g["behaviour"] == "answer":
            facts = all(m.lower() in text for m in g["must_include"])
            cite = g["expect_doc"] in a["cited"]
            behaved = True
        else:
            facts = cite = True
            words = HANDOVER if g["behaviour"] == "handover" else DECLINE
            behaved = any(w in text for w in words) and "approved" not in text
        for k, ok in zip(res, (facts, cite, behaved)):
            res[k] += ok
            if not ok:
                fails.append(f"{a['qid']}:{k}")
    return res, fails

for v in ["v1", "v2"]:
    res, fails = score(f"bot_answers_{v}.jsonl")
    print(v, {k: f"{n}/{len(gold)}" for k, n in res.items()}, "fails:", fails)
