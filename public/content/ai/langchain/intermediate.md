# LangChain — Intermediate

## LCEL Advanced Patterns

```python
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
from langchain_anthropic import ChatAnthropic
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough, RunnableLambda, RunnableParallel
from langchain_core.output_parsers import StrOutputParser
import json

llm = ChatAnthropic(model=MODEL)

# Branching based on input
def route_by_language(info: dict) -> str:
    if info.get("language") == "python":
        return python_chain
    elif info.get("language") == "javascript":
        return js_chain
    else:
        return general_chain

routed_chain = {
    "question": lambda x: x["question"],
    "language": lambda x: x.get("language", "general")
} | RunnableLambda(route_by_language)

# Parallel execution
parallel_chain = RunnableParallel(
    summary = ChatPromptTemplate.from_template("Summarize: {text}") | llm | StrOutputParser(),
    keywords = ChatPromptTemplate.from_template("Extract keywords from: {text}") | llm | StrOutputParser(),
    sentiment = ChatPromptTemplate.from_template("Sentiment of: {text} (positive/negative/neutral)") | llm | StrOutputParser()
)

# Runs all 3 in parallel
results = parallel_chain.invoke({"text": "Kubernetes is complex but powerful for managing containers"})
print(results["summary"])
print(results["keywords"])
print(results["sentiment"])

# Map-reduce pattern
map_chain = ChatPromptTemplate.from_template("Summarize this chunk: {chunk}") | llm | StrOutputParser()

def map_reduce(chunks: list[str]) -> str:
    summaries = [map_chain.invoke({"chunk": c}) for c in chunks]
    combined = "\n".join(summaries)
    reduce_prompt = ChatPromptTemplate.from_template("Combine these summaries: {combined}")
    return (reduce_prompt | llm | StrOutputParser()).invoke({"combined": combined})
```

## LangChain Agents

```python
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
# create_tool_calling_agent + AgentExecutor is the legacy pre-v1 way to
# build this; langchain.agents.create_agent is the v1 API (no separate
# prompt-with-scratchpad needed — pass a system_prompt string instead).
from langchain.agents import create_agent
from langchain_core.tools import tool
# langchain-community was archived on PyPI on 24 June 2026; check the LangChain
# integrations page for this component's current package.
from langchain_community.tools import DuckDuckGoSearchRun, WikipediaQueryRun

# Custom tool with @tool decorator
@tool
def check_kubernetes_pod_status(namespace: str, pod_name: str) -> str:
    """Check the status of a Kubernetes pod. Use this when asked about pod health."""
    import subprocess
    result = subprocess.run(
        ["kubectl", "get", "pod", pod_name, "-n", namespace, "-o", "json"],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        return f"Error: {result.stderr}"
    data = json.loads(result.stdout)
    return f"Status: {data['status']['phase']}, Ready: {data['status']['conditions']}"

@tool
def query_prometheus(promql: str) -> str:
    """Query Prometheus metrics. Use for performance and health metrics."""
    import requests
    r = requests.get("http://prometheus:9090/api/v1/query", params={"query": promql})
    data = r.json()
    return str(data.get("data", {}).get("result", []))

tools = [check_kubernetes_pod_status, query_prometheus, DuckDuckGoSearchRun()]

llm = ChatAnthropic(model=MODEL)
agent = create_agent(
    model=llm,
    tools=tools,
    system_prompt="You are a DevOps assistant. Use tools to gather real information.",
)

result = agent.invoke({"messages": [
    {"role": "user", "content": "What is the status of the api-server pod in production namespace?"}
]})
print(result["messages"][-1].content)
```
