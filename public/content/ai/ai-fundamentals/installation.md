# AI Engineering — Setup Guide

## What You Need to Get Started

AI engineering doesn't require installing a local model. You use API access to cloud models (Claude, OpenAI GPT, etc.) and Python libraries. Here's everything to set up.

## Step 1: Python Setup

```bash
# Verify Python 3.10+ is installed
python3 --version   # Need 3.10 or higher

# Create a virtual environment for AI projects
mkdir ai-projects && cd ai-projects
python3 -m venv venv
source venv/bin/activate   # Mac/Linux
# venv\Scripts\activate   # Windows

# Verify
which python   # should point to venv/bin/python
```

## Step 2: Get an Anthropic API Key (Claude)

1. Go to **console.anthropic.com**
2. Create account → API Keys → Create Key
3. Copy the key (starts with `sk-ant-...`)

```bash
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
# Set as environment variable (don't hardcode in code!)
export ANTHROPIC_API_KEY="sk-ant-your-key-here"

# Add to ~/.bashrc or ~/.zshrc to persist
echo 'export ANTHROPIC_API_KEY="sk-ant-your-key-here"' >> ~/.bashrc

# Test the key
pip install anthropic
python3 -c "
import os, anthropic
client = anthropic.Anthropic()
msg = client.messages.create(
    model=os.environ['LLM_MODEL'],
    max_tokens=1024,
    messages=[{'role': 'user', 'content': 'Say hello!'}]
)
print(''.join(b.text for b in msg.content if b.type == 'text'))
"
# Should print a greeting
```

## Step 3: Install Core AI Libraries

```bash
# Anthropic SDK (Claude)
pip install anthropic

# OpenAI SDK (GPT models, also used with many other providers)
pip install openai

# LangChain (chain LLM calls, build RAG systems)
pip install langchain langchain-anthropic

# Vector database for RAG (LangChain's Chroma integration; installs chromadb)
pip install langchain-chroma

# Loaders and tools that have no package of their own yet. langchain-community
# was archived on PyPI on 24 June 2026: check the LangChain integrations page
pip install langchain-community

# Document loaders
pip install pypdf python-docx

# Embeddings (free, runs locally)
pip install sentence-transformers

# Data processing
pip install pandas numpy

# Web interface for demos
pip install streamlit

# Save all dependencies
pip freeze > requirements.txt
```

## Step 4: Test Everything Works

```python
import os
MODEL = os.environ["LLM_MODEL"]  # set to a current model from your provider's docs
# test_setup.py
import anthropic
import langchain
import chromadb
print("All imports successful!")

client = anthropic.Anthropic()
response = client.messages.create(
    model=MODEL,
    max_tokens=1024,  # leave room: current Claude models can think before answering
    messages=[{"role": "user", "content": "What is 2+2?"}]
)
# Read the text blocks by type: a thinking block can come first
answer = "".join(b.text for b in response.content if b.type == "text")
print(f"Claude says: {answer}")
print(f"Tokens used: {response.usage.input_tokens} in, {response.usage.output_tokens} out")
# Cost at claude-haiku-5-5 prices: from $0.10 per 1M input, from $0.50 per 1M output tokens
print(f"Cost: ~${(response.usage.input_tokens * 0.10 + response.usage.output_tokens * 0.50) / 1_000_000:.5f}")
```

```bash
python3 test_setup.py
# Claude says: 2+2 equals 4.
# Tokens used: 14 in, 12 out
# Cost: ~$0.00001
```

## API Costs — What to Expect

| Model | Input (per 1M tokens) | Output (per 1M tokens) | Good for |
|---|---|---|---|
| claude-haiku-5-5 | from $0.10 | from $0.50 | Q&A, classification, summaries |
| claude-sonnet-5-6 | $2.00 | $10.00 | Complex tasks, code, analysis |
| claude-opus-5-6 | $4.00 | $20.00 | Long-running agentic coding and knowledge work |

Prices from the Claude models overview, platform.claude.com, read 2026-12-23. Prices change often — check platform.claude.com/docs/en/about-claude/pricing for current rates.

**Rule:** Start with Haiku. Use Sonnet for tasks Haiku struggles with. At Haiku 5.5 prices, 1,000 short calls of about 200 input and 200 output tokens each cost roughly $0.12 (1,000 × (200 × $0.10 + 200 × $0.50) ÷ 1,000,000). Very affordable for learning.

## Optional: Run Models Locally (Free, No API Cost)

```bash
# Install Ollama (runs open-source models locally)
# macOS/Linux:
curl -fsSL https://ollama.com/install.sh | sh

# Pull a model (llama3.2 is good and small)
ollama pull llama3.2

# Run it
ollama run llama3.2
# You can now chat with it in the terminal — no API key, no cost

# Use from Python
pip install ollama
python3 -c "
import ollama
r = ollama.chat(model='llama3.2', messages=[{'role':'user','content':'Hello!'}])
print(r['message']['content'])
"
```

## Project Structure

```
ai-projects/
├── venv/                    # Virtual environment (gitignored)
├── .env                     # API keys (NEVER commit this!)
├── requirements.txt         # Dependencies
├── 01_hello_claude.py       # Basic API call
├── 02_chat_history.py       # Multi-turn conversation
├── 03_rag_system.py         # RAG with documents
└── data/                    # Your documents for RAG
```

```bash
# .env file (use python-dotenv to load)
ANTHROPIC_API_KEY=sk-ant-xxx
OPENAI_API_KEY=sk-xxx  # If using OpenAI too
```

## Next Steps

Your AI development environment is ready. Go to **Fundamentals** to start building with the Claude API.
