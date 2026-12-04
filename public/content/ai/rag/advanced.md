# RAG Systems — Advanced

## Production RAG: Re-indexing, Caching, and Cost

**One-line idea:** A RAG system that worked perfectly in a demo can still fail in production — not because retrieval logic is wrong, but because nobody planned for documents changing, costs scaling, or who's allowed to see what.

**Everyday comparison:** A demo RAG system is like a pop-up store open for one afternoon with a fixed stock of items. A production RAG system is like a real store open every day — stock has to be restocked (re-indexing), the same popular items shouldn't need refetching from the warehouse every time (caching), and not every customer should see every shelf (access control).

### Re-indexing Strategy

Documents change. A policy gets updated, a product page gets edited, an old runbook gets deprecated — and if the vector index doesn't know, the RAG system keeps confidently citing the old version.

```python
import hashlib
from datetime import datetime, timezone


def document_hash(content: str) -> str:
    """A simple fingerprint to detect whether a document actually changed."""
    return hashlib.sha256(content.encode()).hexdigest()


def needs_reindex(doc_id: str, current_content: str, index_metadata: dict) -> bool:
    """Only re-embed documents that actually changed — re-embedding
    everything on every run wastes money and time for no benefit."""
    stored_hash = index_metadata.get(doc_id, {}).get("content_hash")
    return stored_hash != document_hash(current_content)


def reindex_changed_documents(documents: list[dict], index_metadata: dict) -> list[dict]:
    changed = [
        doc for doc in documents
        if needs_reindex(doc["id"], doc["content"], index_metadata)
    ]
    for doc in changed:
        index_metadata[doc["id"]] = {
            "content_hash": document_hash(doc["content"]),
            "last_indexed": datetime.now(timezone.utc).isoformat(),
        }
    return changed
```

**Common mistake + fix:** Re-embedding the entire document set on every scheduled run, "just to be safe." Fix: hash-check each document first and only re-embed what actually changed — embedding API calls cost money and time per character, and most documents in a re-index run usually haven't changed at all.

### Caching and Latency/Cost Levers

**One-line idea:** The same question gets asked repeatedly in most real systems — caching the answer (or just the retrieval step) avoids paying the full pipeline cost every single time.

```python
import hashlib
import json
from functools import lru_cache


def cache_key(question: str, filters: dict | None = None) -> str:
    payload = json.dumps({"q": question.strip().lower(), "filters": filters or {}}, sort_keys=True)
    return hashlib.sha256(payload.encode()).hexdigest()


# A simple in-memory cache for the RETRIEVAL step specifically — the
# expensive embedding + vector search, not necessarily the final LLM answer
@lru_cache(maxsize=1000)
def cached_retrieve(question: str) -> tuple:
    results = vectorstore.similarity_search(question, k=5)
    return tuple(doc.page_content for doc in results)
```

The main latency and cost levers, in roughly the order teams usually tune them: lowering `k` (fewer chunks retrieved means less to embed into the prompt and less for the model to read), caching repeated queries, using a smaller/faster embedding model for retrieval while keeping a stronger model for final generation, and batching embedding calls instead of making one API call per document.

**Memory line:** Cache the expensive, repeatable steps. Re-index only what actually changed. Lower k before reaching for a bigger budget.

### Access Control and PII

:::simple
**One-line idea:** RAG has no built-in concept of "this user shouldn't see this document" — if you don't filter retrieval by permissions, the system will happily retrieve and quote from documents the user has no right to see.

**Everyday comparison:** It's like a librarian with no concept of restricted sections, who'll fetch any book on request, including ones from the staff-only archive, simply because someone asked.

```python
def permission_filtered_search(question: str, user_id: str, user_roles: list[str]) -> list:
    """Never retrieve what the user isn't allowed to see — filter BEFORE
    similarity search runs, not after."""
    results = vectorstore.similarity_search(
        question,
        k=10,
        filter={"allowed_roles": {"$in": user_roles}},
    )
    # Defense in depth: re-check permissions on the results too, in case
    # the filter syntax above doesn't match every vector store the same way
    return [doc for doc in results if _user_can_access(doc, user_id, user_roles)]
```

**Try it in 2 minutes:** A support RAG bot indexes both public FAQ pages and internal-only incident reports in the same vector collection, with no metadata distinguishing them. A customer asks a question that happens to be semantically similar to an internal incident. What happens?

**Answer:** Without a permission filter, the internal incident report can be retrieved and quoted back to the customer — a real data leak, caused entirely by a missing access-control step, not a prompt-engineering mistake.

**Common mistake + fix:** Treating access control as a UI-layer concern (just don't show a "restricted" button) while the underlying RAG retrieval has no permission awareness at all. Fix: tag every document with who's allowed to see it at ingestion time, and filter on that tag before similarity search runs, every single query.

**Memory line:** Filter by permission BEFORE similarity search, not after — never retrieve what the user can't see in the first place.
:::

PII (personally identifiable information) deserves the same discipline: if source documents contain names, emails, or ID numbers that shouldn't be exposed in an answer, that has to be handled at ingestion (redaction or masking before indexing) or at generation time (a system-prompt rule plus output filtering) — RAG itself does nothing to protect PII automatically.

## GraphRAG

**One-line idea:** Standard RAG retrieves similar TEXT; GraphRAG retrieves connected FACTS — useful when the answer depends on relationships between things, not just similarity to the question.

**Everyday comparison:** Standard RAG is like searching a library for pages that mention "Alice" and "Bob." GraphRAG is like having a diagram that already shows Alice reports to Bob, who manages the project Alice is asking about — it can answer "who should Alice escalate to?" even if no single page states that directly.

```python
# GraphRAG: use knowledge graphs for better multi-hop reasoning
# Traditional RAG: chunk → embed → search (misses relationships)
# GraphRAG: extract entities/relationships → build graph → traverse for context

# pip install graphrag

# Step 1: Build knowledge graph from documents
# graphrag index --root ./my_docs

# Step 2: Query with graph traversal
from graphrag.query.structured_search.global_search.search import GlobalSearch

# Global search: synthesize across the entire knowledge graph
# Good for: "What are all the security risks mentioned?"
result = await global_searcher.asearch("Summarize all DevOps best practices")

# Local search: find specific entities and their context
# Good for: "Tell me about Kubernetes pod scheduling"
result = await local_searcher.asearch("How does Kubernetes handle pod scheduling?")
```

**Common mistake + fix:** Reaching for GraphRAG by default because it sounds more sophisticated. Fix: GraphRAG costs more to build and maintain (extracting entities/relationships is its own pipeline) — reserve it for questions that genuinely need multi-hop reasoning across documents, and use standard RAG for everything else. GraphRAG tooling is an actively evolving space — this area changes often, check the [Microsoft GraphRAG docs](https://microsoft.github.io/graphrag/) for current setup steps rather than following any fixed example literally.

**Memory line:** GraphRAG answers "how are these connected?" Standard RAG answers "what does this say?"

## RAG Cheatsheet

A quick-reference summary of everything on the Fundamentals and Intermediate pages, for when you already know the concepts and just need the exact call signature.

```python
# ── CHUNKING STRATEGIES ───────────────────────────────────
from langchain_text_splitters import (
    RecursiveCharacterTextSplitter,  # Best general purpose
    MarkdownHeaderTextSplitter,      # Markdown documents
    PythonCodeTextSplitter,          # Python code
    TokenTextSplitter,               # Token-based (most precise)
)

splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,          # Target chunk size in characters
    chunk_overlap=50,        # Overlap between chunks
    separators=["\n\n", "\n", ". ", " ", ""]  # Priority order
)

# ── VECTOR DATABASES ──────────────────────────────────────
# ChromaDB (local dev):
import chromadb
client = chromadb.PersistentClient(path="./chroma_db")
# Set the distance function explicitly — any similarity threshold you
# filter on later only makes sense for the specific metric you chose here.
collection = client.get_or_create_collection("docs", metadata={"hnsw:space": "cosine"})
collection.add(documents=texts, embeddings=embeddings, ids=ids)
results = collection.query(query_embeddings=[q_emb], n_results=5)

# Pinecone (production):
import os
from pinecone import Pinecone, ServerlessSpec
pc = Pinecone(api_key=os.environ["PINECONE_API_KEY"])
index = pc.Index("my-index")
index.upsert(vectors=[(doc_id, embedding, metadata) for doc_id, embedding, metadata in records])
results = index.query(vector=q_emb, top_k=5, include_metadata=True)

# pgvector (if you already use PostgreSQL):
# CREATE EXTENSION vector;
# CREATE INDEX ON docs USING hnsw (embedding vector_cosine_ops);
# SELECT content FROM docs ORDER BY embedding <=> $1 LIMIT 5;

# ── EVALUATION METRICS ────────────────────────────────────
# pip install ragas
from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy, context_precision

results = evaluate(
    dataset=eval_dataset,
    metrics=[faithfulness, answer_relevancy, context_precision],
)
# faithfulness: Is the answer supported by the context? (hallucination check)
# answer_relevancy: Does the answer address the question?
# context_precision: Were the retrieved chunks relevant?
```

## Putting It Together: a Production Readiness Checklist

Before calling a RAG system "production-ready," it's worth walking through what actually changed since the prototype stage. A prototype typically has: one static document set, no access control, no caching, and no evaluation beyond "it looked right when I tried it." Production needs an answer for each of those: a re-indexing plan for when documents change, a permission filter on every retrieval call, a cache for repeated questions, and a real labelled evaluation set that gets re-run whenever the pipeline changes.

**Memory line:** If you can't answer "what happens when a document changes," "who can see what," and "how do we know it's still working" — it's still a prototype, not a production system, no matter how good the demo looked.
