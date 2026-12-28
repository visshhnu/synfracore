# Dense retrieval: embed paragraph chunks with a small local embedding model
# (BAAI/bge-small-en-v1.5, MIT licence, via fastembed; CPU, no API) and
# search them with a FAISS inner-product index. The vectors are normalised,
# so inner product = cosine similarity.
import json
import faiss, numpy as np
from fastembed import TextEmbedding

docs = [json.loads(l) for l in open("helpdesk_docs.jsonl", encoding="utf-8")]
pool = [d for d in docs if d["status"] == "current" and d["audience"] == "public"]
chunks = [(d["id"], p) for d in pool for p in d["text"].split("\n\n") if not p.startswith("## ")]
model = TextEmbedding("BAAI/bge-small-en-v1.5")
vecs = np.array(list(model.embed([t for _, t in chunks])), dtype="float32")
faiss.normalize_L2(vecs)
index = faiss.IndexFlatIP(vecs.shape[1])
index.add(vecs)
print(f"{len(chunks)} chunks, {vecs.shape[1]} dimensions")

for q in ["money back after buying a yearly plan", "my phone is gone and I can't sign in"]:
    qv = np.array(list(model.embed([q])), dtype="float32")
    faiss.normalize_L2(qv)
    scores, ids = index.search(qv, 3)
    print(q)
    for s, i in zip(scores[0], ids[0]):
        print(f"  {s:.3f}  {chunks[i][0]}  {chunks[i][1][:55]!r}")
