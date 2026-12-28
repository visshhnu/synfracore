# Two ways to chunk the help-centre docs: fixed-size windows, and splitting
# on paragraphs within a size limit. Each chunk keeps its document id, title
# and version so an answer can cite it later.
import json

docs = [json.loads(l) for l in open("helpdesk_docs.jsonl", encoding="utf-8")]

def fixed(text, size=200, overlap=40):
    out, i = [], 0
    while i < len(text):
        out.append(text[i:i + size])
        i += size - overlap
    return out

def by_paragraph(text, limit=400):
    out, cur = [], ""
    for para in text.split("\n\n"):
        if cur and len(cur) + len(para) + 2 > limit:
            out.append(cur)
            cur = para
        else:
            cur = f"{cur}\n\n{para}" if cur else para
    return out + ([cur] if cur else [])

refund = next(d for d in docs if d["id"] == "KB-001")
f, p = fixed(refund["text"]), by_paragraph(refund["text"])
print(f"KB-001: {len(refund['text'])} chars -> {len(f)} fixed chunks, {len(p)} paragraph chunks")
print("fixed chunk 2 starts mid-sentence:", repr(f[1][:60]))
print("paragraph chunk 2 starts:", repr(p[1][:60]))

chunks = [{"chunk_id": f"{d['id']}#{i}", "doc": d["id"], "title": d["title"], "version": d["version"], "text": c}
          for d in docs for i, c in enumerate(by_paragraph(d["text"]), 1)]
print("all docs:", len(docs), "docs ->", len(chunks), "paragraph chunks")
print("first chunk metadata:", {k: v for k, v in chunks[0].items() if k != "text"})
