# ServiceHub Local Setup & Developer Guide

## 1. Prerequisites

- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher
- **MongoDB**: MongoDB Atlas connection URI or local MongoDB daemon
- **Qdrant**: Local standalone Qdrant binary (`qdrant.exe` on Windows or Docker)
- **Ollama** (Optional for LLM generation): `qwen3:4b` running on `http://localhost:11434`

---

## 2. Environment Configuration

### Backend (`backend/.env`)
```bash
PORT=5000
NODE_ENV=development
MONGODB_URI="your_mongodb_connection_string"
JWT_SECRET="your_jwt_secret_at_least_32_characters"
REFRESH_SECRET="your_refresh_secret_at_least_32_characters"

# Qdrant Vector Database
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=servicehub_knowledge

# Embeddings (Local Transformers.js)
EMBEDDING_MODEL=Xenova/all-MiniLM-L6-v2
EMBEDDING_DIMENSIONS=384

# RAG Thresholds
RAG_TOP_K=5
RAG_MIN_SCORE=0.4
RAG_CHUNK_SIZE=1000
RAG_CHUNK_OVERLAP=150

# AI Agent
AGENT_MAX_STEPS=8
VOICE_ENABLED=true

# Ollama Local LLM
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen3:4b
```

---

## 3. Starting Services

### Step 1: Start Qdrant Vector Database
```powershell
cd c:\Users\Admin\Desktop\service\backend
.\qdrant.exe
```
Verify health: `http://localhost:6333/dashboard` or `http://localhost:6333/collections`

### Step 2: Seed Authoritative ServiceHub Catalog
```powershell
cd c:\Users\Admin\Desktop\service\backend
npm run seed
```
Seeds 15 verified Indian providers, 6 core service categories (Plumbing, Electrical, AC Cleaning, Deep Cleaning, Haircut & Grooming), verified addresses, and sample test accounts.

### Step 3: Start Backend API
```powershell
cd c:\Users\Admin\Desktop\service\backend
npm run build
npm start
```
Server runs on `http://localhost:5000`. Health check: `http://localhost:5000/health`.

### Step 4: Start Frontend Dev Server
```powershell
cd c:\Users\Admin\Desktop\service\web
npm run dev
```
Frontend runs on `http://localhost:5175`.

---

## 4. Default Seed Test Credentials

| Account Role | Email | Password |
|---|---|---|
| **Admin** | `admin@servicehub.com` | `ServiceHub@2026` |
| **Customer** | `alex@servicehub.com` | `ServiceHub@2026` |
| **Customer** | `priya@servicehub.com` | `ServiceHub@2026` |
| **Provider** | `suresh.plumber@servicehub.com` | `ServiceHub@2026` |
| **Provider** | `vikram.barber@servicehub.com` | `ServiceHub@2026` |
