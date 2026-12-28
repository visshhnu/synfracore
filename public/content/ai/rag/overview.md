# RAG — Retrieval Augmented Generation

**Before you start:** basic familiarity with calling an LLM API (system prompts, message history) is assumed — see LLM Engineering or the OpenAI/Anthropic API courses first if those are new. Python is used throughout the examples.

RAG is the most important pattern in production LLM systems. It solves the fundamental problem of LLMs: they have a knowledge cutoff and don't know about your private data. RAG lets LLMs answer questions about YOUR documents, databases, and real-time information.

## Why This Exists (The Hook)

An LLM's knowledge is frozen at whenever its training data was collected, and it has never seen your company's internal documents at all — no amount of clever prompting can make it know something it was never shown. Fine-tuning the model on your data is possible but expensive, slow, and has to be redone every time the underlying documents change. RAG solves both problems at once: instead of teaching the model your data permanently, you search your own documents at the moment of the question and hand the relevant pieces to the model as part of the prompt — updateable instantly, cheap, and the model only ever "knows" what you actually gave it.

**Analogy** — An LLM without RAG is like a brilliant expert taking a closed-book exam — impressive recall, but if the answer isn't already in their memory, they simply can't get it right, and they'll often guess with total confidence instead of saying so. RAG turns it into an open-book exam: right before answering, the expert is handed the exact pages of your company handbook relevant to the question, and now they're combining their real reasoning ability with your actual, current information instead of a fixed memory.

**Try it (2 minutes)** — Reason through why RAG needs a similarity search step and can't just paste in every document: if a company has 10,000 pages of internal documentation but a model's context window can only hold roughly 100 pages of text, what has to happen before those documents can be "injected into the prompt" at all? (This is exactly what the embedding model and vector database below are for — finding the small number of pages actually relevant to *this* question, out of all 10,000.)

## The Problem RAG Solves

```flow
{
  "layout": "flow",
  "steps": [
    { "label": "User Question", "sublabel": "\"What is our Q3 deployment policy?\"", "color": "slate" },
    { "label": "Without RAG", "sublabel": "\"I don't have access to your company's internal policies.\"", "color": "red" },
    { "label": "With RAG: Search + Inject", "sublabel": "Finds the relevant policy, injects it into the prompt", "color": "blue" },
    { "label": "Grounded Answer", "sublabel": "\"According to your policy document, Q3 deployments require...\"", "color": "green" }
  ]
}
```

LLMs are expensive to fine-tune and have training cutoffs. RAG is cheaper, more accurate for factual retrieval, and updateable in real-time.

## RAG Architecture

```flow
{
  "layout": "stack",
  "steps": [
    { "label": "Document Loader", "sublabel": "PDFs, URLs, Confluence, Notion, S3...", "color": "slate" },
    { "label": "Text Splitter", "sublabel": "Chunk into smaller pieces", "color": "blue" },
    { "label": "Embedding Model", "sublabel": "Text -> vector, e.g. text-embedding-3-small", "color": "purple" },
    { "label": "Vector Database", "sublabel": "Pinecone, Chroma, Weaviate, pgvector", "color": "amber" },
    { "label": "Query -> Search -> Inject -> Response", "sublabel": "At query time: embed query, similarity search, top K chunks into the prompt", "color": "green" }
  ]
}
```

## Chunking Strategies

How you split documents dramatically affects RAG quality.

```python
from langchain_text_splitters import (
    RecursiveCharacterTextSplitter,
    MarkdownHeaderTextSplitter,
    TokenTextSplitter,
)

# Strategy 1: Recursive Character Splitting (most common)
splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,        # Characters per chunk
    chunk_overlap=200,      # Overlap prevents cutting context
    separators=["\n\n", "\n", " ", ""],  # Split on these in order
)
chunks = splitter.split_documents(docs)

# Strategy 2: Split by Markdown headers (for structured docs)
md_splitter = MarkdownHeaderTextSplitter(
    headers_to_split_on=[
        ("#", "Header1"),
        ("##", "Header2"),
        ("###", "Header3"),
    ]
)
chunks = md_splitter.split_text(markdown_text)
# Each chunk keeps header context in metadata

# Strategy 3: Token-based (for LLM context window optimization)
token_splitter = TokenTextSplitter(
    encoding_name="cl100k_base",  # GPT-4 tokenizer
    chunk_size=512,               # Tokens, not chars
    chunk_overlap=50,
)
```

**Chunking rules of thumb:**
- Technical docs: 500-1000 chars with 100-200 overlap
- Legal/compliance: 1000-2000 chars (context matters)
- Code: split by function/class, not arbitrary chars
- Always include metadata: source file, page number, section

## Vector Databases

```python
# Chroma — local, great for development (pip install langchain-chroma)
from langchain_chroma import Chroma
from langchain_openai import OpenAIEmbeddings

embeddings = OpenAIEmbeddings(model="text-embedding-3-small")

# Create and persist — set the distance function explicitly so any
# similarity threshold used later (score_threshold, etc.) is well-defined
vectorstore = Chroma.from_documents(
    documents=chunks,
    embedding=embeddings,
    persist_directory="./chroma_db",
    collection_name="company_docs",
    collection_metadata={"hnsw:space": "cosine"}
)

# Load existing
vectorstore = Chroma(
    persist_directory="./chroma_db",
    embedding_function=embeddings,
    collection_name="company_docs"
)

# Search
results = vectorstore.similarity_search(
    "What is the deployment process?",
    k=5  # Return top 5 most relevant chunks
)

# Search with scores — the 0.7 threshold is only meaningful for the
# distance metric and embedding model this collection was built with;
# re-tune it if either changes
results = vectorstore.similarity_search_with_relevance_scores(
    "deployment policy",
    k=5,
    score_threshold=0.7  # Only return if relevance > 0.7
)
```

```python
# Pinecone — managed, production-grade
# pip install langchain-pinecone (it relies on the current pinecone client;
# remove an old pinecone-client v2 dependency first)
import pinecone
from langchain_pinecone import PineconeVectorStore

pc = pinecone.Pinecone(api_key="YOUR_API_KEY")
index = pc.Index("company-knowledge-base")

vectorstore = PineconeVectorStore(index=index, embedding=embeddings)

# Metadata filtering — only search chunks whose metadata matches
results = vectorstore.similarity_search(
    "deployment policy",
    k=5,
    filter={"department": "engineering", "doc_type": "policy"}
)
```

## Complete Production RAG Pipeline

```python
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_chroma import Chroma
# langchain-community was archived on PyPI on 24 June 2026; check the LangChain
# integrations page for this component's current package.
from langchain_community.document_loaders import (
    PyPDFLoader, WebBaseLoader, ConfluenceLoader
)
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda
from typing import List
import logging
import os

logger = logging.getLogger(__name__)

MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs

class RAGPipeline:
    def __init__(self, persist_dir: str = "./vectorstore"):
        self.embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
        self.llm = ChatOpenAI(model=MODEL)  # temperature left unset: LangChain then omits it, and its ChatOpenAI guard drops a custom value only for o1/gpt-5, not GPT-6 (langchain_openai source, read 2026-12-23)
        self.persist_dir = persist_dir
        self.vectorstore = None

    def ingest_documents(self, sources: List[str]):
        """Load, chunk, and index documents."""
        all_docs = []

        for source in sources:
            logger.info(f"Loading: {source}")
            if source.endswith(".pdf"):
                loader = PyPDFLoader(source)
            elif source.startswith("http"):
                loader = WebBaseLoader(source)
            else:
                raise ValueError(f"Unsupported source: {source}")

            docs = loader.load()
            # Add source metadata
            for doc in docs:
                doc.metadata["source"] = source

            all_docs.extend(docs)

        # Split into chunks
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
        )
        chunks = splitter.split_documents(all_docs)
        logger.info(f"Created {len(chunks)} chunks from {len(all_docs)} documents")

        # Create vector store (explicit distance function — see Fundamentals)
        self.vectorstore = Chroma.from_documents(
            documents=chunks,
            embedding=self.embeddings,
            persist_directory=self.persist_dir,
            collection_metadata={"hnsw:space": "cosine"},
        )
        logger.info("Ingestion complete")

    def load_existing(self):
        """Load existing vector store."""
        self.vectorstore = Chroma(
            persist_directory=self.persist_dir,
            embedding_function=self.embeddings,
        )

    def build_chain(self):
        """Build the RAG chain."""
        retriever = self.vectorstore.as_retriever(
            search_type="mmr",          # Maximum Marginal Relevance — diverse results
            search_kwargs={
                "k": 6,                 # Retrieve 6 chunks
                "fetch_k": 20,          # Fetch 20, then pick diverse 6
                "lambda_mult": 0.7,     # 0=max diversity, 1=max relevance
            }
        )

        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a helpful assistant that answers questions 
based strictly on the provided context documents.

Rules:
- Only use information from the provided context
- If the answer is not in the context, say "I don't have information about that in the provided documents"
- Always cite the source document
- Be concise and direct

Context:
{context}"""),
            ("human", "{question}")
        ])

        def format_docs(docs):
            parts = []
            for doc in docs:
                source = doc.metadata.get("source", "unknown")
                page = doc.metadata.get("page", "")
                parts.append(f"[Source: {source}{f', page {page}' if page else ''}]\n{doc.page_content}")
            return "\n\n---\n\n".join(parts)

        chain = (
            {
                "context": retriever | format_docs,
                "question": RunnablePassthrough()
            }
            | prompt
            | self.llm
            | StrOutputParser()
        )

        return chain

    def query(self, question: str, stream: bool = False) -> str:
        chain = self.build_chain()
        if stream:
            for chunk in chain.stream(question):
                print(chunk, end="", flush=True)
            print()
        else:
            return chain.invoke(question)


# Usage
rag = RAGPipeline()

# First time — ingest documents
rag.ingest_documents([
    "docs/deployment-policy.pdf",
    "docs/incident-runbook.pdf",
    "https://company.wiki/engineering/standards",
])

# Subsequent times — load existing
# rag.load_existing()

answer = rag.query("What is the rollback procedure for production deployments?")
print(answer)
```

## Advanced RAG Techniques

```python
# 1. Hybrid Search — combine semantic + keyword
# BM25Retriever lives in langchain_community (archived on PyPI on 24 June
# 2026; check the LangChain integrations page); EnsembleRetriever moved to
# langchain_classic in the LangChain v1 reorganization (pip install
# langchain-classic).
from langchain_community.retrievers import BM25Retriever
from langchain_classic.retrievers import EnsembleRetriever

bm25_retriever = BM25Retriever.from_documents(chunks)
bm25_retriever.k = 5

vector_retriever = vectorstore.as_retriever(search_kwargs={"k": 5})

# Combine: 60% vector, 40% keyword
hybrid_retriever = EnsembleRetriever(
    retrievers=[bm25_retriever, vector_retriever],
    weights=[0.4, 0.6]
)

# 2. Re-ranking — reorder retrieved docs by relevance
# ContextualCompressionRetriever also moved to langchain_classic in the
# LangChain v1 reorganization.
from langchain_classic.retrievers.contextual_compression import ContextualCompressionRetriever
from langchain_cohere import CohereRerank

reranker = CohereRerank(top_n=3)  # Keep top 3 after reranking
compression_retriever = ContextualCompressionRetriever(
    base_compressor=reranker,
    base_retriever=vector_retriever
)

# 3. Query transformation — improve retrieval with query rewriting
query_transform_prompt = ChatPromptTemplate.from_template("""
Generate 3 different search queries to find information about: {question}
Output only the queries, one per line.
""")

def generate_queries(question: str) -> List[str]:
    response = llm.invoke(query_transform_prompt.format(question=question))
    return response.content.strip().split("\n")
```

## Evaluating RAG Quality

```python
# Key metrics for RAG evaluation:

# 1. Retrieval precision — are retrieved chunks relevant?
# 2. Answer faithfulness — does answer stay within retrieved context?
# 3. Answer relevancy — does answer actually address the question?

# Use RAGAS framework for automated evaluation
from ragas import evaluate
from ragas.metrics import (
    faithfulness,
    answer_relevancy,
    context_recall,
    context_precision,
)

# Build evaluation dataset
eval_data = {
    "question": ["What is the deployment rollback process?"],
    "answer": [rag.query("What is the deployment rollback process?")],
    "contexts": [retriever.get_relevant_documents("deployment rollback")],
    "ground_truth": ["The rollback process involves reverting the Git commit..."]
}

results = evaluate(eval_data, metrics=[
    faithfulness,
    answer_relevancy,
    context_precision,
    context_recall
])
print(results)
```

## RAG vs. Fine-Tuning: When Each One Actually Fits

**One-line idea:** RAG changes what the model KNOWS at the moment of answering; fine-tuning changes how the model BEHAVES, permanently.

**Everyday comparison:** Giving an employee a reference binder to consult (RAG) is different from sending them to a training course that changes their habits going forward (fine-tuning). Need them to know this quarter's numbers? Hand them the binder — update it any time. Need them to always respond in a specific tone or format? That's training, not a binder.

:::simple
**One-line idea:** Pick RAG for facts that change; pick fine-tuning for behavior that should stay consistent.

| Need | Reach for |
|---|---|
| Answer questions using documents that update often | RAG |
| Cite sources for every claim | RAG |
| Always respond in a specific JSON format or house style | Fine-tuning |
| Teach domain-specific reasoning patterns the base model doesn't have | Fine-tuning |
| Both — current facts AND a consistent response style | Both together: a fine-tuned model that also uses RAG |

**Try it in 2 minutes:** A support team wants their bot to (a) always reply in a specific three-part format, and (b) know about products launched last week. Does this need RAG, fine-tuning, or both?

**Answer:** Both — fine-tuning (or careful prompting) locks in the three-part format consistently, while RAG keeps the product knowledge current without needing to retrain every time a product launches.

**Common mistake + fix:** Trying to bake new facts into a model permanently through fine-tuning. Fix: fine-tuning is a poor tool for fact injection — it's slow, expensive to update, and the model can still get facts wrong even after training on them. RAG is almost always the better tool for that specific job.

**Memory line:** RAG = what the model knows right now. Fine-tuning = how the model always behaves.
:::

**Practice:** [RAG & AI Agents — 25 free questions →](/practice/ai-rag-agents-practice)

## Interview Questions

**What is the difference between RAG and fine-tuning?**
Fine-tuning trains the model weights on your data — expensive (thousands of dollars), slow, and the model's knowledge is frozen at training time. RAG retrieves relevant information at inference time and injects it into the prompt — cheap, fast, and updateable instantly by adding new documents. Fine-tuning is better for learning new response styles, formats, or domain-specific reasoning patterns. RAG is better for factual knowledge that changes frequently. Most production systems use RAG; fine-tuning is reserved for specific behavioral changes.

**How do you handle a RAG system that returns wrong or hallucinated answers?**
First, check retrieval quality — are the right chunks being retrieved? Use similarity score thresholds to reject low-confidence retrievals. Second, improve chunking — ensure chunks have enough context (add surrounding text, parent document). Third, strengthen the system prompt with "only answer from context" instructions. Fourth, add a faithfulness check — have a second LLM call verify the answer is supported by the retrieved context. Fifth, implement human feedback loops to identify and fix systematic failures.

**What embedding model should you use?**
For English: OpenAI `text-embedding-3-small` (1536 dims, cost-effective) or `text-embedding-3-large` (3072 dims, higher quality). For multilingual: `text-embedding-3-large` or Cohere's multilingual embeddings. For on-premise/privacy: `sentence-transformers/all-mpnet-base-v2` (free, good quality). Key principle: use the same model for indexing AND querying — mixing models breaks semantic search.
