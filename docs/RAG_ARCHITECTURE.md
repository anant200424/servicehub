# ServiceHub Enterprise RAG Architecture

## 1. Overview

ServiceHub implements a production-grade Retrieval-Augmented Generation (RAG) system utilizing local-first, free open-source components. No proprietary external APIs (OpenAI, Gemini, Anthropic, Pinecone) are required for baseline local operation.

---

## 2. RAG Component Stack

| Layer | Component | Specification |
|---|---|---|
| Vector Database | **Qdrant** | Local standalone daemon on `http://localhost:6333` |
| Collection | `servicehub_knowledge` | 384 dimensions, Cosine distance |
| Embeddings Model | **Transformers.js** | `Xenova/all-MiniLM-L6-v2` (Local in-process ONNX) |
| Local LLM | **Ollama** | `qwen3:4b` on `http://localhost:11434` |
| Primary App DB | **MongoDB Atlas** | Document metadata, chunks count, SHA-256 checksums |
| Fallback Grounding | **Extractive Chunk Synthesizer** | Deterministic context synthesis when Ollama is offline |

---

## 3. Ingestion Pipeline

```
DOCUMENT UPLOAD (PDF, TXT, MD, JSON)
       ↓
FILE INTEGRITY & MIME VALIDATION (Max 10MB)
       ↓
SHA-256 CHECKSUM CALCULATION
       ↓
DUPLICATE CHECK (MongoDB query on checksum: if exists, return existing record)
       ↓
TEXT EXTRACTION & CLEANING (pdf-parse / unicode normalization)
       ↓
PAGE-AWARE CHUNKING (Size: 1000 chars, Overlap: 150 chars)
       ↓
BATCH VECTOR EMBEDDING (384-dim normalized float32 arrays)
       ↓
QDRANT UPSERT (Payload: documentId, chunkIndex, page, content, checksum, title)
       ↓
MONGODB METADATA RECORD CREATION (Status: INDEXED)
```

---

## 4. Query Retrieval & Relevance Guardrails

1. User queries are vectorized via `EmbeddingService.embedText`.
2. Qdrant performs cosine similarity search using configurable top-K (`RAG_TOP_K=5`).
3. Chunks below `RAG_MIN_SCORE=0.4` are pruned.
4. When sufficient context is found, verified document sources (Document name, Page number, match score) are returned with the answer.
5. If score threshold is not met, the system returns an informative fallback message advising the user to contact the 24/7 ServiceHub helpline at `1800-SERVICE-HUB`. It never invents citations or hallucinates policies.
