# LangChain — Cheatsheet

```python
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
OPENAI_MODEL = os.environ["OPENAI_MODEL"]  # set to a current model from your provider's docs
# ── INSTALLATION ──────────────────────────────────────────
# pip install langchain langchain-anthropic langchain-openai
# pip install langchain-chroma sentence-transformers
# pip install langchain-community  # loaders; archived on PyPI on 24 June 2026,
#   check the LangChain integrations page for each loader's current package

# ── LLM SETUP ─────────────────────────────────────────────
from langchain_anthropic import ChatAnthropic
from langchain_openai import ChatOpenAI

llm_claude = ChatAnthropic(model=MODEL)
llm_openai = ChatOpenAI(model=OPENAI_MODEL)

# ── PROMPTS ───────────────────────────────────────────────
from langchain_core.prompts import ChatPromptTemplate, PromptTemplate

# Chat prompt
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a {role}."),
    ("human", "{question}")
])

# Format
messages = prompt.format_messages(role="expert", question="What is Kubernetes?")

# ── CHAINS (LCEL) ─────────────────────────────────────────
from langchain_core.output_parsers import StrOutputParser

# Basic chain
chain = prompt | llm_claude | StrOutputParser()
result = chain.invoke({"role": "DevOps expert", "question": "What is K8s?"})

# With batch/streaming/async
results = chain.batch([{"role": "x", "question": "q1"}, {"role": "y", "question": "q2"}])
for chunk in chain.stream({"role": "x", "question": "q"}): print(chunk, end="")
result = await chain.ainvoke({"role": "x", "question": "q"})

# ── RAG ───────────────────────────────────────────────────
from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import TextLoader  # see the install note

# Load and split
docs = TextLoader("file.txt").load()
chunks = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50).split_documents(docs)

# Create vector store
vectorstore = Chroma.from_documents(chunks, OpenAIEmbeddings())
retriever = vectorstore.as_retriever(search_kwargs={"k": 5})

# RAG chain — prefer an LCEL runnable over RetrievalQA (legacy pre-v1):
# retrieval_chain = {"context": retriever, "query": RunnablePassthrough()} | prompt | llm_claude
# RetrievalQA still works via langchain_classic (pip install langchain-classic):
from langchain_classic.chains import RetrievalQA  # legacy — see the LCEL line above for the current approach
qa = RetrievalQA.from_chain_type(llm=llm_claude, retriever=retriever, return_source_documents=True)
result = qa.invoke({"query": "How do I deploy to Kubernetes?"})

# ── AGENTS ────────────────────────────────────────────────
# create_tool_calling_agent + AgentExecutor is the legacy pre-v1 way to
# build a tool-calling agent. langchain.agents.create_agent is the v1 API.
from langchain.agents import create_agent
from langchain_core.tools import tool

@tool
def search_docs(query: str) -> str:
    """Search internal documentation."""
    return retriever.invoke(query)[0].page_content if retriever.invoke(query) else "Not found"

tools = [search_docs]
agent = create_agent(model=llm_claude, tools=tools, system_prompt="Use the available tools to answer.")
result = agent.invoke({"messages": [{"role": "user", "content": "Find info about Kubernetes networking"}]})

# ── MEMORY ────────────────────────────────────────────────
# ConversationBufferWindowMemory + ConversationChain are legacy pre-v1 —
# v1 manages conversation state through create_agent's own message list
# (as above) or a LangGraph checkpointer for persistence across sessions.
# Still available via langchain_classic for existing code:
from langchain_classic.memory import ConversationBufferWindowMemory
from langchain_classic.chains import ConversationChain

memory = ConversationBufferWindowMemory(k=5)  # Last 5 turns
conv = ConversationChain(llm=llm_claude, memory=memory)
conv.predict(input="What is Docker?")
conv.predict(input="How does it compare to Kubernetes?")

# ── OUTPUT PARSERS ────────────────────────────────────────
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser
from langchain_core.output_parsers import CommaSeparatedListOutputParser, PydanticOutputParser
from pydantic import BaseModel

class JobInfo(BaseModel):
    title: str
    company: str
    skills: list[str]

parser = PydanticOutputParser(pydantic_object=JobInfo)
chain = prompt | llm_claude | parser
result = chain.invoke({"question": "Extract job info: Senior Engineer at Google, needs Python, AWS"})
```
