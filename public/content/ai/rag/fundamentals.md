# RAG Systems — Fundamentals

## What is RAG

**One-line idea:** RAG finds the right few paragraphs out of thousands, then hands only those to the model as part of its prompt.

**Everyday comparison:** Think of a librarian helping you write a report. You don't hand them every book in the library and ask them to read all of it first — they go find the 3-4 most relevant pages, bring those to your desk, and you write using just those pages. RAG is the librarian step, done automatically, every time a user asks a question.

```
RAG = Retrieval Augmented Generation

Problem: LLMs have a knowledge cutoff and can't access private data
Solution: Retrieve relevant documents at query time, inject into prompt

Flow:
  User question
      ↓
  Embed question → vector
      ↓
  Search vector database (find similar document chunks)
      ↓
  Retrieve top-K chunks
      ↓
  Inject chunks into prompt + question
      ↓
  LLM generates answer grounded in retrieved context
```

The full pipeline has six real steps, and each one is a place where quality can be won or lost: **load** the raw documents, **clean** them, **chunk** them into small pieces, **embed** each piece into a vector, **store** those vectors, and **retrieve** the right ones back out at question time. This page covers load through store; the next page, Intermediate, covers retrieve and the steps after it (re-ranking, evaluation).

**Common mistake + fix:** Treating RAG as "just embeddings and a vector database." The vector database is one step in a six-step pipeline — a weak loader or bad chunking choice upstream will quietly produce bad answers no matter how good the vector database is downstream.

**Memory line:** Load → clean → chunk → embed → store → retrieve. Six steps, not one.

## Loading and Cleaning Documents

**One-line idea:** Before anything can be searched, it has to exist as plain, readable text — and most real documents don't start that way.

A PDF exported from a design tool, an HTML page with navigation menus and ads, or a Confluence export with embedded images all need to be turned into clean text before chunking makes sense. Skipping this step is the single most common reason a RAG system returns garbled or irrelevant answers — not because retrieval is broken, but because what got indexed was never readable in the first place.

```python
from pathlib import Path
from pypdf import PdfReader


def load_and_clean(path: str) -> str:
    """Load a text or PDF file and strip the noise that hurts retrieval."""
    if path.lower().endswith(".pdf"):
        reader = PdfReader(path)
        raw = "\n".join(page.extract_text() or "" for page in reader.pages)
    else:
        raw = Path(path).read_text(encoding="utf-8", errors="ignore")

    # Collapse repeated whitespace/newlines left over from extraction
    cleaned = " ".join(raw.split())

    # Drop common boilerplate lines (headers, footers, nav text) —
    # a real pipeline would use a library for this; shown inline here
    # so the logic is visible.
    noise_markers = ["Skip to content", "Cookie preferences", "Page "]
    lines = [
        line for line in raw.splitlines()
        if not any(marker in line for marker in noise_markers)
    ]
    return "\n".join(lines) if lines else cleaned


text = load_and_clean("docs/employee-handbook.pdf")
print(f"Loaded {len(text)} characters")
```

**Common mistake + fix:** Indexing a PDF's raw extracted text, including repeated page headers/footers and broken mid-word line breaks from column layouts. Fix: always inspect a sample of extracted text before indexing anything — "garbage in, garbage retrieved" applies to RAG just as much as any other data pipeline.

## Building a RAG Pipeline

```python
import os
from anthropic import Anthropic
import chromadb
from chromadb.utils import embedding_functions

MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs

# 1. Setup embedding model and vector DB
ef = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="all-MiniLM-L6-v2"  # Fast, good quality, free
)
chroma = chromadb.Client()
# Setting the distance function explicitly matters: a threshold like the
# dist < 0.8 filter below is only meaningful for the specific metric
# (here, cosine) and embedding model it was tuned against.
collection = chroma.create_collection(
    "docs", embedding_function=ef, metadata={"hnsw:space": "cosine"}
)

# 2. Ingest documents (chunk and embed)
def ingest_document(text: str, doc_id: str, metadata: dict):
    """Split document into chunks and store in vector DB."""
    # Simple chunking by sentences (use LangChain for better chunking)
    chunks = []
    sentences = text.split('. ')
    current_chunk = ""

    for sentence in sentences:
        if len(current_chunk) + len(sentence) < 500:  # 500 char chunks
            current_chunk += sentence + ". "
        else:
            if current_chunk:
                chunks.append(current_chunk.strip())
            current_chunk = sentence + ". "
    if current_chunk:
        chunks.append(current_chunk.strip())

    collection.add(
        documents=chunks,
        ids=[f"{doc_id}_chunk_{i}" for i in range(len(chunks))],
        metadatas=[{**metadata, "chunk": i} for i in range(len(chunks))]
    )
    return len(chunks)

# Ingest your docs
ingest_document(open("runbook.md").read(), "runbook", {"source": "runbook.md", "type": "operations"})
ingest_document(open("api-docs.md").read(), "api-docs", {"source": "api-docs.md", "type": "api"})

# 3. Query with RAG
client = Anthropic()

def rag_query(question: str, n_results: int = 5) -> str:
    # Retrieve relevant chunks
    results = collection.query(
        query_texts=[question],
        n_results=n_results,
        include=["documents", "metadatas", "distances"]
    )

    # Build context from retrieved chunks
    context_parts = []
    for doc, meta, dist in zip(
        results["documents"][0],
        results["metadatas"][0],
        results["distances"][0]
    ):
        if dist < 0.8:  # Filter by similarity threshold
            context_parts.append(f"Source: {meta['source']}\n{doc}")

    context = "\n\n---\n\n".join(context_parts)

    # Generate answer
    response = client.messages.create(
        model=MODEL,
        max_tokens=1024,
        system="""You are a helpful assistant. Answer questions based ONLY on the provided context.
If the context doesn't contain enough information, say so clearly.
Always cite which source document you used.""",
        messages=[{
            "role": "user",
            "content": f"Context:\n{context}\n\nQuestion: {question}"
        }]
    )
    return "".join(b.text for b in response.content if b.type == "text")
```

**Common mistake + fix:** Forgetting the `dist < 0.8` similarity-threshold filter and feeding the model whatever came back, even when nothing retrieved was actually relevant. Fix: always have a "nothing relevant found" path — an LLM handed irrelevant context will often still try to answer from it, which looks like a wrong answer, not a missing one. The `0.8` cutoff itself isn't portable: it has to be re-tuned any time the distance metric or embedding model changes, since cosine distance, Euclidean distance, and different embedding models all produce numbers on different scales.

## Chunking Strategies

**One-line idea:** A chunk is the unit of text the system can retrieve — too small and it loses meaning, too large and it drowns the real answer in noise.

**Everyday comparison:** Imagine answering a question by handing someone either a single word, or an entire 300-page book. Neither helps. A chunk should be more like a well-written paragraph: enough to stand on its own, short enough to stay focused on one idea.

:::simple
**One-line idea:** Chunk size and overlap are a trade-off, not a fixed rule — the right numbers depend on what you're splitting.

**Everyday comparison:** Chunk size is like paragraph length in a textbook. Overlap is like repeating the last sentence of one paragraph at the start of the next, so a reader who only sees one paragraph doesn't miss the connecting idea.

| Setting | Too small | Too large |
|---|---|---|
| Chunk size | Loses context — "it" has no clear subject anymore | Mixes multiple topics — retrieval returns noise alongside the answer |
| Overlap | A fact gets cut exactly at a chunk boundary and is lost | Wastes storage and retrieval budget on duplicated text |

**Try it in 2 minutes:** A legal contract has one clause per paragraph, each 150-300 words. Would a 1500-character chunk size with 50-character overlap serve this document well?

**Answer:** Roughly, yes — 1500 characters comfortably holds a 150-300 word clause as one self-contained chunk, so a reader (or retriever) gets the whole clause at once. A much smaller chunk size, like 300 characters, would likely cut clauses in half instead.

**Common mistake + fix:** Using the same chunk size for every document type. Fix: technical docs and legal/compliance text need larger chunks (context matters more); short FAQ-style content can use smaller ones.

**Memory line:** Chunk size = how much fits in one piece. Overlap = the safety net so nothing gets cut and lost.
:::

```python
# 1. Fixed size (simple, often good enough)
def fixed_size_chunks(text, chunk_size=500, overlap=50):
    chunks = []
    for i in range(0, len(text), chunk_size - overlap):
        chunks.append(text[i:i + chunk_size])
    return chunks

# 2. Recursive character splitting (better)
from langchain_text_splitters import RecursiveCharacterTextSplitter
splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,
    chunk_overlap=50,
    separators=["\n\n", "\n", ". ", " ", ""]
)
chunks = splitter.split_text(document)

# 3. Semantic chunking (best quality)
# Split at topic boundaries, not character counts
# Use embedding similarity to detect topic shifts

# 4. Document-aware (for structured docs)
# Markdown: split on ## headings
# Code: split on function/class boundaries
# PDFs: split on pages or sections
```

Strategy 4, document-aware (also called **structure-aware**) chunking, deserves its own explanation: instead of cutting text every N characters regardless of what's there, it cuts at the document's own natural boundaries — a markdown heading, a function definition, a numbered clause. This matters because a fixed-size cut has no idea it just split a table in half or separated a heading from the paragraph it introduces; a structure-aware cut never does that, because it only cuts where the document itself already has a seam.

**Memory line:** Fixed-size chunking cuts by length. Structure-aware chunking cuts by meaning.

## Embedding Models

**One-line idea:** An embedding is just a long list of numbers that represents what a piece of text *means* — texts with similar meaning get numbers that are close together.

**Everyday comparison:** Think of plotting every book in a library on a map, where books about similar topics end up near each other geographically, even if their titles share no words at all. A search for "canine training" would land near a book titled "Raising a Puppy," because they're close on the meaning-map — not because any word matches.

```python
# Free / Open Source (example models — compare current options on the
# MTEB leaderboard or your provider's docs before picking one)
# all-MiniLM-L6-v2: Fast, 384 dims
# all-mpnet-base-v2: Larger, 768 dims, slower
# BAAI/bge-m3: Multilingual

# API-based (paid, example models)
# OpenAI text-embedding-3-small: Cheap, 1536 dims
# OpenAI text-embedding-3-large: Higher dimensional, 3072 dims
# Cohere embed-v3: Multilingual

import openai

EMBEDDING_MODEL = "text-embedding-3-small"  # example only — compare current options
                                             # on the MTEB leaderboard / provider docs

def embed(texts: list[str]) -> list[list[float]]:
    response = openai.embeddings.create(
        model=EMBEDDING_MODEL,
        input=texts
    )
    return [item.embedding for item in response.data]
```

:::simple
**One-line idea:** The embedding model you use to index your documents must be the exact same one you use to embed the user's question — mixing models breaks search silently.

**Everyday comparison:** It's like two people using different map projections to describe the same city. Both maps are internally consistent, but a coordinate from one map means something completely different plotted on the other. "Close" on one embedding model's map isn't "close" on another's.

**Try it in 2 minutes:** A team indexes 10,000 documents with `all-MiniLM-L6-v2`, then later switches their query code to embed questions with `text-embedding-3-small` to save a library import. What happens to search quality, and why?

**Answer:** Search quality collapses, often silently — the two models place meaning in different, incompatible vector spaces, so "distance" between a query vector and a document vector no longer reflects actual similarity. The fix is re-embedding everything with the new model, not just the queries.

**Common mistake + fix:** Upgrading an embedding model for new documents but leaving old documents embedded with the previous model in the same collection. Fix: re-embed the entire collection on any model change — there's no safe way to mix two models' vectors in one search.

**Memory line:** One embedding model per collection — for indexing AND querying, always the same one.
:::

## Vector Databases

**One-line idea:** A vector database is just a regular database that's specifically good at one query: "find me the N stored vectors closest to this one."

**Everyday comparison:** A normal database answers "find rows where city = 'Mumbai'" instantly because of an index built for exact matches. A vector database answers "find the 5 most similar vectors to this one" instantly, using a different kind of index (commonly HNSW or IVFFlat) built for approximate nearest-neighbor search instead of exact matches.

```
ChromaDB:   Open source, easy setup, good for prototypes
Pinecone:   Managed, scalable, simple API
Weaviate:   Open source, schema-aware, built-in BM25
Qdrant:     Open source, fast, rich filtering
pgvector:   PostgreSQL extension — if you already use Postgres
            No extra DB to manage!

# pgvector example
CREATE EXTENSION vector;
CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    content TEXT,
    embedding vector(1536),  -- dimension matches your model
    metadata JSONB
);
-- HNSW is the default choice for most new pgvector setups — unlike IVFFlat,
-- it doesn't need existing data in the table before you build it.
CREATE INDEX ON documents USING hnsw (embedding vector_cosine_ops);
-- IVFFlat is still a reasonable option for very large tables where HNSW's
-- build time/memory is too high, but it must be built AFTER the table
-- already has representative data loaded, or its clusters are badly tuned:
-- CREATE INDEX ON documents USING ivfflat (embedding vector_cosine_ops);

-- Similarity search
SELECT content, metadata,
       1 - (embedding <=> $1::vector) AS similarity
FROM documents
ORDER BY embedding <=> $1::vector
LIMIT 5;
```

**Common mistake + fix:** Picking a managed vector database before checking whether the team already runs PostgreSQL. Fix: pgvector turns an existing Postgres instance into a working vector store with one `CREATE EXTENSION` — genuinely the lowest-effort production option when Postgres is already part of the stack, since there's no new database to operate, back up, or secure.

**Memory line:** Vector database = fast approximate "find the closest ones" search. pgvector = get that for free if you already run Postgres.

That's load, clean, chunk, embed, and store — five of the six pipeline steps. The sixth, **retrieve**, is where most of the real engineering work happens once the basics are in place: picking top-k, combining keyword and vector search, filtering by metadata, and re-ranking. That's the subject of the next page, Intermediate.
