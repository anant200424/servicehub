# ServiceHub Knowledge Management & Admin Controls

## 1. Overview

ServiceHub provides a centralized knowledge management lifecycle for administrators to curate, ingest, reindex, monitor, and delete enterprise documentation supporting the RAG engine.

---

## 2. Document Status Lifecycle

Every document uploaded to the system transitions through well-defined states:
- `PENDING`: Upload received, stored on disk, queued for processing.
- `PROCESSING`: Text extraction (PDF/TXT/MD/JSON) and chunking in progress.
- `INDEXED`: 384-dimensional vector embeddings generated and stored in Qdrant collection `servicehub_knowledge`.
- `FAILED`: Document corrupt, unsupported MIME, or unextractable text; error logged in document metadata.

---

## 3. Administrative Operations

Administrators can perform the following operations via the Admin Knowledge section (`/admin`):
1. **Upload Document**: Supports drag-and-drop for `.pdf`, `.txt`, `.md`, and `.json` files up to 10MB.
2. **Duplicate Ingestion Prevention**: Files with identical SHA-256 checksums are immediately identified; vector points are preserved without redundant indexing.
3. **Reindex**: Re-parses original file from storage, re-chunks, regenerates embeddings, and atomically refreshes Qdrant points.
4. **Retry Failed**: Resumes processing for documents that failed due to transient vector database or embedding errors.
5. **Delete Document**: Removes the MongoDB metadata record, deletes physical file copy, and deletes all corresponding vector points in Qdrant via payload filter `{ documentId: docId }`.
6. **Health Metrics**: Real-time display of indexed documents, total vector chunks, and Qdrant collection health status.
