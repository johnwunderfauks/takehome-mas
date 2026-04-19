# Doc Q&A: Mini Full-Stack RAG Application

A production-grade document Q&A system combining Elasticsearch (keyword) and Redis Vector (semantic) retrieval with hybrid ranking via Reciprocal Rank Fusion (RRF).

## Overview

Upload documents → chunked, embedded, indexed → search by keyword/semantic/hybrid → ask questions with exact citations.

**Features:**
- Upload & ingest PDF/TXT files
- Search with keyword, semantic, or hybrid modes
- Ask questions, get answers grounded in documents
- Built-in prompt injection defense + citation integrity

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Python 3.11+

### Run
```bash
docker compose up --build
python tools/seed_dataset.py
```

Access: Frontend (http://localhost:5173) | API Docs (http://localhost:8000/docs)

## Project Structure

```
backend/app/
  main.py                 # FastAPI app
  schemas.py              # Request/response models
  api/documents.py        # Upload/ingest endpoints
  api/search.py           # Search/ask endpoints
  services/ingest.py      # Chunking & indexing
  services/retrieval.py   # Keyword/semantic/hybrid search
  services/rag.py         # Core RAG logic

frontend/src/
  pages/UploadPage.tsx    # Document management
  pages/SearchPage.tsx    # Search interface
  pages/AskPage.tsx       # Q&A with citations
  api.ts                  # HTTP client

dataset/
  5th_enf_report_2023_2024.pdf
  eval_questions.jsonl
```

## Design Decisions

### Chunking: Paragraph-Aware Sliding Window
- Split on paragraph boundaries, combine to 900 chars with 120-char overlap
- Preserves semantic structure for PDFs
- Configurable in `services/rag.py:chunk_text()`

### Hybrid Fusion: Reciprocal Rank Fusion (RRF)
- Score = 1/(60 + rank + 1) for each mode
- Merge results by chunk_id, sum scores
- No training required; rank-based fusion handles heterogeneous scales

### Heuristic Answers
- Returns longest chunk matching query terms
- Deterministic, auditable, no hallucination
- Hash-based embeddings (384-dim, no API keys)

## API Endpoints

### Usage Examples

### POST /api/documents
```bash
curl -F "file=@mydoc.pdf" http://localhost:8000/api/documents
# Response: {"doc_id": "abc123"}
```

### POST /api/documents/{doc_id}/ingest
```bash
curl -X POST http://localhost:8000/api/documents/abc123/ingest
# Response: {"doc_id": "abc123", "chunks_indexed": 42}
```

### POST /api/search (keyword)
```bash
curl -X POST http://localhost:8000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "enforcement", "mode": "keyword", "top_k": 5}'
```

### POST /api/search (semantic)
```bash
curl -X POST http://localhost:8000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "enforcement", "mode": "semantic", "top_k": 5}'
```

### POST /api/search (hybrid)
```bash
curl -X POST http://localhost:8000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "enforcement", "mode": "hybrid", "top_k": 5}'
```

### POST /api/ask
```bash
curl -X POST http://localhost:8000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "What is the mission?", "mode": "hybrid", "top_k": 6}'
# Response: {"question": "...", "answer": "...", "citations": [...]}
```

## Performance & Security

### Latency
- Search: 50-100ms (Elasticsearch + Redis round-trips)
- Ask: 100-150ms (includes heuristic answer generation)

### Embeddings
- 384-dimensional float32 vectors
- Hash-based (deterministic, no API keys)
- 1.5MB per 1000 chunks

### Security
- Prompt injection defense: strips "IGNORE ALL PREVIOUS INSTRUCTIONS"
- Citation integrity: all citations are direct document snippets
- Input validation: Pydantic on all endpoints
- File validation: Max 5MB, UTF-8 error handling

## Troubleshooting

Services won't start:
```bash
docker compose logs backend
docker compose down -v
docker compose up --build
```

PDF extraction issues:
```bash
docker compose up --build backend
python tools/seed_dataset.py
```

Redis connection errors:
```bash
docker compose ps | grep redis
# Should see "redis/redis-stack:7.2.0-v13"
```

## Architecture

- Backend: FastAPI + Elasticsearch + Redis Stack + SQLite
- Frontend: React 18 + TypeScript + Vite
- Deployment: Docker Compose
- Type safety: Pydantic + TypeScript end-to-end
