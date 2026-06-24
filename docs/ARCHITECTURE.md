# Architecture Document

## High Level Architecture

Browser

↓

Next.js Frontend

↓

FastAPI Backend

↓

LangGraph Agent

↓

Tools Layer

├── SQL Tool

├── RAG Tool

├── Chart Tool

└── Summary Tool

↓

Ollama

↓

Qwen / Llama / DeepSeek

---

## Components

### Frontend

Responsibilities:

* Chat UI
* Analytics View
* Document Upload
* Model Selection

Technology:

* Next.js
* Tailwind
* shadcn/ui

---

### Backend

Responsibilities:

* Agent orchestration
* Tool execution
* Prompt handling
* API exposure

Technology:

* FastAPI
* LangGraph

---

### SQL Layer

Responsibilities:

* Query generation
* Query execution
* Data retrieval

Technology:

* SQLite
* SQLAlchemy

---

### RAG Layer

Responsibilities:

* PDF ingestion
* Embedding generation
* Retrieval

Technology:

* ChromaDB
* BGE Embeddings

---

### LLM Layer

Responsibilities:

* Reasoning
* Summarization
* Tool selection

Technology:

* Ollama

Models:

* Qwen3
* Llama3
* DeepSeek
