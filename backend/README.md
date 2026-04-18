# Omni-SRE Backend — Core & RAG Foundation

Production-grade FastAPI backend powering the **Omni-SRE** autonomous AI Site Reliability Engineer.  
This phase delivers the embedding pipeline, Supabase vector storage integration, and RAG-based memory search.

---

## 📁 Project Structure

```
backend/
├── app/
│   ├── main.py          # FastAPI app, routes, startup
│   ├── config.py        # Environment loading & validation
│   ├── database.py      # Supabase client (service role key)
│   ├── embeddings.py    # SentenceTransformer embedding generator
│   ├── rag.py           # RAG memory search (cosine similarity)
│   └── models.py        # Pydantic schemas
├── requirements.txt
├── .env.example
└── README.md
```

---

## 🛠️ Setup Instructions

### 1. Prerequisites

- **Python 3.10+**
- **pip** (or a virtualenv manager of your choice)
- A **Supabase** project with the `incidents` table and `pgvector` extension enabled

### 2. Clone & Navigate

```bash
cd backend
```

### 3. Create a Virtual Environment

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables

```bash
copy .env.example .env    # Windows
# cp .env.example .env    # macOS / Linux
```

Open `.env` and fill in:

| Variable                    | Description                            |
| --------------------------- | -------------------------------------- |
| `SUPABASE_URL`              | Your Supabase project URL              |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (**not** the anon key) |
| `GROQ_API_KEY`              | Groq API key for LLM inference         |

### 6. Supabase — Create the `match_incidents` RPC

Run this SQL in your Supabase SQL Editor to enable RAG search:

```sql
-- Enable pgvector if not already enabled
CREATE EXTENSION IF NOT EXISTS vector;

-- Incidents table (if not created yet)
CREATE TABLE IF NOT EXISTS incidents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id text NOT NULL,
    title text NOT NULL,
    description text DEFAULT '',
    resolution text DEFAULT '',
    embedding vector(384)
);

-- Cosine similarity search function
CREATE OR REPLACE FUNCTION match_incidents(
    query_embedding vector(384),
    match_workspace_id text,
    match_count int DEFAULT 5
)
RETURNS TABLE (
    id uuid,
    workspace_id text,
    title text,
    description text,
    resolution text,
    similarity float
)
LANGUAGE sql STABLE
AS $$
    SELECT
        i.id,
        i.workspace_id,
        i.title,
        i.description,
        i.resolution,
        1 - (i.embedding <=> query_embedding) AS similarity
    FROM incidents i
    WHERE i.workspace_id = match_workspace_id
      AND i.embedding IS NOT NULL
    ORDER BY i.embedding <=> query_embedding
    LIMIT match_count;
$$;
```

---

## 🚀 Running the Server

```bash
# From the backend/ directory
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The server starts at **http://localhost:8000**.  
Interactive API docs: **http://localhost:8000/docs**

---

## 🧪 API Testing

### Health Check

```bash
curl http://localhost:8000/api/health
```

**Response:**

```json
{ "status": "ok", "service": "omni-sre-backend" }
```

### Sync Embeddings

Generates embeddings for all incidents that don't have one yet:

```bash
curl -X POST http://localhost:8000/api/embeddings/sync
```

**Response:**

```json
{ "processed": 25, "updated": 25 }
```

---

## 📐 Architecture Notes

| Component         | Role                                                       |
| ----------------- | ---------------------------------------------------------- |
| `config.py`       | Single source of truth for env vars; validates on startup  |
| `database.py`     | Lazy-singleton Supabase client                             |
| `embeddings.py`   | CPU-only SentenceTransformer (`all-MiniLM-L6-v2`)          |
| `rag.py`          | Cosine similarity search via `match_incidents` RPC         |
| `models.py`       | Pydantic schemas for type safety across the entire backend |
| `main.py`         | FastAPI app, API router, embedding sync endpoint           |

---

## ⚡ Performance Considerations

- **Lazy model loading** — the SentenceTransformer is loaded only on the first embedding request.
- **Batch processing** — embedding sync operates in configurable batches (`BATCH_SIZE` in `config.py`) to avoid memory spikes.
- **Per-row error handling** — a single failed row does not abort the entire sync job.
- **Zero-vector fallback** — empty or whitespace-only text produces a deterministic zero vector instead of crashing.

---

## 📄 License

Internal use — Omni-SRE project.
