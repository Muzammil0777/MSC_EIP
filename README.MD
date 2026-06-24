# MSC Copilot: Private Enterprise Intelligence Platform

MSC Copilot is a secure, private enterprise intelligence portal designed to run entirely within local or private cloud boundaries. It enables conversational analysis over relational databases (SQL) and unstructured corporate knowledge documents (PDF RAG). The system processes all queries, database interactions, vector embeddings, and LLM inferences locally, ensuring 100% data privacy and compliance.

---

## 🚀 Key Features

*   **Context-Aware Document RAG**: Restricts similarity vector searches strictly to active PDF attachments in the chat session, preventing context pollution from unrelated files. Fallback queries scan the global vault if no files are attached.
*   **Natural Language to SQL Engine**: Translates conversational questions into SQLite-compliant queries, runs them against transactional sales databases via SQLAlchemy, and automatically handles runtime database exceptions.
*   **Automatic Interactive Visualizations**: Dynamically detects multi-dimensional SQL result sets and renders interactive, responsive SVG-based charts (Line, Bar, or Pie graphs) using Recharts.
*   **Safe LLM Execution & Loop Prevention**: Interfaces with local Ollama instances via the structured `/api/chat` endpoint. Leverages optimized temperature ($0.3$), repetition penalty ($1.1$), and a custom $120\text{s}$ timeout to prevent model loop repetition and handle weight cold-load latency.
*   **Smart Follow-up Context Routing**: Automatically generates 2-3 logical follow-up questions at the end of each response. Clicking these suggestions propagates existing file attachments, maintaining conversation context.

---

## 🛠 Tech Stack

*   **Frontend**: Next.js 16.2 (React 19), Tailwind CSS v4, Recharts, Lucide Icons.
*   **Backend**: FastAPI, Uvicorn ASGI server, SQLAlchemy ORM.
*   **Agentic Orchestrator**: LangGraph (StateGraph).
*   **Vector Database**: ChromaDB (with local `all-MiniLM-L6-v2` 384-dimensional dense embeddings).
*   **LLM Serving**: Local Ollama (configured with custom temperature, repetition penalty, and timeout).
*   **Relational Database**: SQLite.

---

## 📊 Algorithmic Specifications & Workflows

### 1. LangGraph State Machine Process

The backend query processing pipeline is structured as a deterministic state machine using LangGraph:

```
                  +----------------------+
                  |  classify_intent     |
                  +----------------------+
                       /     |      \
                     /       |        \
                   /         |          \
                 v           v            v
           +--------+   +--------+   +---------+
           |  sql   |   |  rag   |   | general |
           +--------+   +--------+   +---------+
                 \           |            /
                   \         |          /
                     v       v        v
                  +----------------------+
                  |  generate_response   |
                  +----------------------+
```

1.  **classify_intent_node**: Analyzes query tokens. Routes queries to the `sql` branch if database tables are mentioned (e.g., *sales*, *revenue*). Routes queries to the `rag` branch if active file attachments or document terms are present. Otherwise, defaults to the `general` direct generation branch.
2.  **sql_executor_node**: Translates natural language into database-safe SQL, executes queries against the database, and returns column-row lists.
3.  **rag_retriever_node**: Executes vector similarity searches against ChromaDB, applying metadata filters to isolate active PDF attachments.
4.  **generate_response_node**: Combines context snippets or SQL result matrices and prompts the LLM to synthesize the final structured Markdown answer.

### 2. Document Chunking & Vector Search
*   **Sliding Window Chunking**: Documents are processed using a sliding window algorithm:
    $$\text{Window Size} = 1000 \text{ characters}$$
    $$\text{Overlap} = 200 \text{ characters (20\%)}$$
    This overlap prevents losing context across chunk boundaries.
*   **Embeddings**: Chunks are embedded into a 384-dimensional space using the local `all-MiniLM-L6-v2` SentenceTransformer model.
*   **Constrained Filtering**: For active attachments, the similarity search uses ChromaDB's `$in` operator to restrict search space strictly to the active PDF file names:
    ```json
    { "source": { "$in": ["Backend_Security.pdf", "AI_Architecture.pdf"] } }
    ```

---

## 📦 Local Setup Instructions

### 1. Prerequisites & LLM Installation
Install [Ollama](https://ollama.com) on your local machine and download the required open-weight models:
```bash
# Core programming, SQL translation, and reasoning model
ollama run qwen2.5-coder:7b

# Core synthesis and instruction model
ollama run llama3.1:latest
```
Verify that the Ollama service is listening at `http://localhost:11434`.

### 2. Backend Setup
1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Create a virtual environment and install dependencies:
    ```bash
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    ```
3.  Run the SQLite database seeder script to populate sales transaction records:
    ```bash
    python seed.py
    ```
4.  Start the FastAPI gateway server:
    ```bash
    python run.py
    ```
    The backend API service is hosted at `http://localhost:8000`.

### 3. Frontend Setup
1.  Navigate to the frontend directory:
    ```bash
    cd ../frontend
    ```
2.  Install the required Node.js modules:
    ```bash
    npm install
    ```
3.  Start the Next.js development server:
    ```bash
    npm run dev
    ```
    Open `http://localhost:3000` in your web browser.

---

## 🧪 Testing and Verification

Run the Python pytest suite to verify agent intent classification, vector metadata filters, and database connectivity:
```bash
cd backend
python -m pytest
```

---

## 🏢 Enterprise Production Scaling Pathway

For moving MSC Copilot from a local proof-of-concept to a secure, enterprise-grade, air-gapped deployment, follow these transitions:

| Component | Local Proof-of-Concept | Enterprise Production Upgrade | Architectural Benefit |
| :--- | :--- | :--- | :--- |
| **Relational Database** | SQLite (local file) | **PostgreSQL** (AWS Aurora / GCP AlloyDB) | Concurrent writes, high availability, row-level security (RLS). |
| **Vector Database** | ChromaDB (local file) | **pgvector (PostgreSQL)** or **Qdrant** | Unified SQL and vector transactions; scales past millions of vectors. |
| **LLM Inference Node** | Ollama local server | Private **vLLM** cluster on GPUs | PagedAttention KV cache management; AWQ 4-bit model quantization. |
| **Agent Orchestration** | LangGraph (In-memory) | **LangGraph Cloud** (Redis / Postgres persistent state) | High concurrency request state checkpointing and session persistence. |
| **Observability** | Stdout terminal prints | **Langfuse** / **LangSmith** | Detailed token auditing, latency tracing per node, and user feedback tracking. |

### Security & Air-Gap Compliance (VPC Isolation)
1.  **Network Subnetting**: Deploy all services (FastAPI, Qdrant/PostgreSQL, and private vLLM nodes) within private VPC subnets. Remove internet gateways to enforce a fully air-gapped workspace.
2.  **PrivateLink Connections**: Access external cloud APIs (e.g., private Azure OpenAI) exclusively through AWS PrivateLink or Azure Private Endpoints over VPN or ExpressRoute.
3.  **Row-Level Security (RLS)**: Restrict access to database records based on Active Directory / Okta SSO groups by mapping roles dynamically:
    ```sql
    CREATE POLICY rls_policy ON sales TO bi_analyst_role USING (user_region = CURRENT_USER_REGION);
    ```
4.  **Governance Guardrails**: Integrate Llama Guard safety classification nodes at the beginning of the LangGraph pipeline to intercept prompt injection attempts.