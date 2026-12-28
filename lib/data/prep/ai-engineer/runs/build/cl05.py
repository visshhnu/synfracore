# An exact-match response cache in front of the model. The key is built from
# everything that changes the answer: model, prompt version, the normalised
# question and the ids/versions of the retrieved documents. Without the
# document versions, a policy change would keep serving old answers.
import hashlib, json, re

def key(model, prompt_version, question, docs):
    q = re.sub(r"\s+", " ", question.strip().lower().rstrip("?"))
    raw = json.dumps([model, prompt_version, q, sorted(docs)], separators=(",", ":"))
    return hashlib.sha256(raw.encode()).hexdigest()[:16]

cache, calls = {}, 0
def answer(question, docs):
    global calls
    k = key("claude-haiku-5-5", "faq-v7", question, docs)
    if k not in cache:
        calls += 1
        cache[k] = f"(model answer #{calls})"
    return k, cache[k]

for q, d in [("How long is the reset link valid?", ["KB-003@v3"]),
             ("how long is the reset link valid", ["KB-003@v3"]),
             ("How long is the reset link valid?", ["KB-003@v4"])]:
    print(f"{q!r:<38} {d} -> {answer(q, d)}")
print("model calls:", calls, "for 3 requests")
