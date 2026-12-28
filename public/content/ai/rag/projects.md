# RAG Systems -- Portfolio Projects

Three projects, each demonstrating a different real-world RAG pattern recruiters actually ask about: grounded Q&A with citations, hybrid search over structured data, and multi-source synthesis. Build all three and you can speak to chunking, retrieval, and evaluation from direct experience, not just theory.

---

## Project 1: Ask Your PDF Policies

**Level:** Intermediate | **Time:** 3 days | **GitHub:** `rag-knowledge-base`

Internal knowledge base Q&A -- upload company policy PDFs, get accurate answers with citations, and a clear "I don't know" when the answer genuinely isn't in the documents.

```python
import os
from anthropic import Anthropic
# langchain-community was archived on PyPI on 24 June 2026; check the LangChain
# integrations page for this component's current package.
from langchain_community.document_loaders import DirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma  # pip install langchain-chroma
from langchain_ollama import OllamaEmbeddings  # pip install langchain-ollama

client = Anthropic()
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs


class KnowledgeBase:
    def __init__(self, docs_dir: str):
        docs = DirectoryLoader(docs_dir, glob="**/*.pdf").load()
        chunks = RecursiveCharacterTextSplitter(
            chunk_size=500, chunk_overlap=50
        ).split_documents(docs)

        # Explicit distance function (cosine) — the score < 0.8 threshold
        # below is only meaningful for this specific metric/embedding model
        self.vectorstore = Chroma.from_documents(
            chunks, OllamaEmbeddings(model="nomic-embed-text"),
            collection_metadata={"hnsw:space": "cosine"},
        )
        print(f"Indexed {len(chunks)} chunks from {len(docs)} documents")

    def ask(self, question: str) -> dict:
        sources = self.vectorstore.similarity_search_with_score(question, k=4)
        relevant = [(doc, score) for doc, score in sources if score < 0.8]
        context = "\n\n".join(
            f"[{doc.metadata.get('source', '')}]\n{doc.page_content}"
            for doc, _ in relevant
        )

        response = client.messages.create(
            model=MODEL,
            max_tokens=1000,
            system="""Answer based ONLY on the context provided.
Always cite which document your answer comes from.
If the answer is not in the context, say so clearly.""",
            messages=[{
                "role": "user",
                "content": f"Context:\n{context}\n\nQuestion: {question}",
            }],
        )

        return {
            "answer": "".join(b.text for b in response.content if b.type == "text"),
            "sources": [doc.metadata.get("source") for doc, _ in relevant],
            "cost": f"${(response.usage.input_tokens * 0.00025 + response.usage.output_tokens * 0.00125) / 1000:.4f}",
        }


kb = KnowledgeBase(os.environ.get("POLICY_DOCS_DIR", "./company-docs"))
result = kb.ask("What is our refund policy?")
print(result["answer"])
print("Sources:", result["sources"])
```

**Steps:**
1. Collect 10-20 real policy PDFs (or use publicly available sample policies)
2. Index them and build a simple Streamlit or CLI interface for asking questions
3. Write a 20-question labelled test set with the correct source document for each
4. Measure recall@k on that test set before and after any chunking change
5. Add a visible "source" citation under every answer, and a clear fallback when nothing relevant is found

**Acceptance checks:**
- [ ] Every answer shown to a user includes at least one cited source document
- [ ] A question with no matching document returns "I don't have information about that" instead of a guess
- [ ] Recall@k on the 20-question test set is measured and documented, not just eyeballed
- [ ] Changing chunk size or k and re-running the test set shows a measurable before/after difference

---

## Project 2: Multi-Source Research Assistant

**Level:** Advanced | **Time:** 4 days | **GitHub:** `rag-research-assistant`

RAG system that searches across web + internal docs + uploaded files simultaneously.

```python
# langchain-community was archived on PyPI on 24 June 2026; check the LangChain
# integrations page for this component's current package.
from langchain_community.tools import DuckDuckGoSearchResults
from langchain_community.document_loaders import PyPDFLoader

def research(question: str, uploaded_files: list = None):
    sources = []

    # Source 1: Web search
    web_results = DuckDuckGoSearchResults(num_results=3).run(question)
    sources.append({"type": "web", "content": web_results})

    # Source 2: Uploaded files
    if uploaded_files:
        for file in uploaded_files:
            docs = PyPDFLoader(file).load()
            relevant = vectorstore.similarity_search(question, k=2)
            sources.append({"type": "document", "content": relevant})

    # Source 3: Curated knowledge base
    internal = internal_vectorstore.similarity_search(question, k=3)
    sources.append({"type": "internal", "content": internal})

    # Synthesize from all sources
    return synthesize_answer(question, sources)
```

**Steps:**
1. Build the three-source retrieval function above (web, uploaded files, internal KB)
2. Add source attribution so every claim in the final answer names which source it came from
3. Add a re-ranking step over the combined candidates from all three sources
4. Export the final research report as a PDF with sources listed at the bottom

**Acceptance checks:**
- [ ] Every synthesized answer section names which source (web/document/internal) it drew from
- [ ] Re-ranking is demonstrably used — log and compare candidate order before/after re-ranking on one real query
- [ ] The exported PDF report is readable and includes a sources section
- [ ] A query with no good results from any source says so, rather than fabricating a synthesis

---

## Project 3: Hybrid Search Over a Product Catalog

**Level:** Intermediate | **Time:** 2 days | **GitHub:** `rag-hybrid-catalog`

A product search tool that combines exact matching (SKU codes, model numbers) with semantic search (natural-language descriptions) — the case where vector-only search genuinely falls short.

```python
from langchain_chroma import Chroma  # pip install langchain-chroma
# langchain-community was archived on PyPI on 24 June 2026; check the LangChain
# integrations page for this component's current package.
from langchain_community.retrievers import BM25Retriever
# EnsembleRetriever moved to langchain_classic in the LangChain v1
# reorganization (pip install langchain-classic).
from langchain_classic.retrievers import EnsembleRetriever
from langchain_openai import OpenAIEmbeddings


def build_catalog_search(products: list[dict]) -> EnsembleRetriever:
    """products = [{'id': 'SKU-4821', 'description': '...', 'category': '...'}]"""
    texts = [f"{p['id']}: {p['description']}" for p in products]

    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    vectorstore = Chroma.from_texts(texts, embeddings)
    dense_retriever = vectorstore.as_retriever(search_kwargs={"k": 10})

    sparse_retriever = BM25Retriever.from_texts(texts)
    sparse_retriever.k = 10

    # Keyword-heavy weighting — exact SKU/model-number matches should win
    return EnsembleRetriever(
        retrievers=[dense_retriever, sparse_retriever],
        weights=[0.4, 0.6],
    )


search = build_catalog_search(load_product_catalog())
results = search.invoke("SKU-4821")              # exact match should surface this immediately
results = search.invoke("a quiet desk fan")      # semantic match, no exact keyword overlap
```

**Steps:**
1. Load a real or sample product catalog (50-200 products is enough)
2. Build both a dense (vector) and sparse (BM25) retriever over it
3. Combine them with an `EnsembleRetriever`, and test with both an exact-code query and a natural-language query
4. Measure precision@k on a small labelled set of (query, expected product) pairs for dense-only, sparse-only, and hybrid — compare all three

**Acceptance checks:**
- [ ] An exact SKU/model-number query returns that exact product in the top result
- [ ] A natural-language, no-keyword-overlap query still returns a relevant product
- [ ] Precision@k is measured and compared across dense-only, sparse-only, and hybrid configurations
- [ ] The dense/sparse weight split is a documented, tested choice — not a default left untouched

---

## Portfolio Checklist
- [ ] Working demo with real documents
- [ ] Accuracy measured: test set with known answers
- [ ] Source citations in every answer
- [ ] Cost per query documented
- [ ] Handles "I do not know" gracefully (no hallucination)
