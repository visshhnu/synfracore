# LangChain Interview Questions

## Core Concepts

**Q: What is LangChain?**

LangChain is a framework for building LLM-powered applications. It provides abstractions over LLM providers, chain composition, agent frameworks, memory, and 100+ integrations.

**Q: LCEL (LangChain Expression Language)**

```python
import os
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

llm = ChatOpenAI(model=OPENAI_MODEL)
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a DevOps expert."),
    ("human", "{question}")
])
chain = prompt | llm | StrOutputParser()  # Pipe operator composes steps
result = chain.invoke({"question": "What is a Pod?"})

# Streaming
for chunk in chain.stream({"question": "Explain Terraform"}):
    print(chunk, end="")
```

**Q: LangChain tools and agents**

```python
import os
from langchain_core.tools import tool
# create_tool_calling_agent + AgentExecutor is the legacy pre-v1 way to
# build this; langchain.agents.create_agent is the v1 API.
from langchain.agents import create_agent
from langchain_anthropic import ChatAnthropic

MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs

@tool
def check_pod_status(namespace: str, pod_name: str) -> str:
    """Check the status of a Kubernetes pod in a namespace."""
    return f"Pod {pod_name} in {namespace}: Running, 2/2 containers ready"

# LLM reads docstring to decide when to call the tool
agent = create_agent(model=ChatAnthropic(model=MODEL), tools=[check_pod_status])
result = agent.invoke({"messages": [{"role": "user", "content": "Is api-server running in production?"}]})
```

**Q: RAG pipeline**

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_qdrant import QdrantVectorStore  # pip install langchain-qdrant

splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
chunks = splitter.split_documents(docs)
vectorstore = QdrantVectorStore.from_documents(
    chunks, OpenAIEmbeddings(),
    url="http://localhost:6333",  # a running Qdrant; location=":memory:" to try it
    collection_name="docs",
)
retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
```

**Q: LangSmith observability**

```python
import os
os.environ["LANGCHAIN_TRACING_V2"] = "true"
os.environ["LANGCHAIN_API_KEY"] = "your-key"
# All LangChain calls traced — shows prompts, tokens, latency, costs
```

## Revision Notes
```
LCEL: prompt | llm | parser (pipe operator)
.invoke() | .stream() | .ainvoke() | .batch()
TOOLS: @tool decorator — LLM reads docstring to decide when to use
AGENT: create_agent(model, tools) (v1) — create_tool_calling_agent + AgentExecutor is the legacy pre-v1 way
RAG: loader -> splitter -> embeddings -> vectorstore -> retriever -> chain
LANGSMITH: LANGCHAIN_TRACING_V2=true -> automatic tracing
```
