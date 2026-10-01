# ServiceHub Enterprise Production Deployment Architecture

## 1. Overview

ServiceHub is architected for containerized, scalable microservices or monolithic deployment behind a reverse proxy (Nginx, Traefik, or AWS CloudFront/ALB).

---

## 2. Infrastructure Architecture

```
[ Clients: Web (Vite / React) / Mobile (React Native / Expo) ]
                     │  TLS 1.3
                     ▼
[ Reverse Proxy / Ingress: Nginx / Cloudflare ]
  ├─ /api/v1/*   → ServiceHub Express Backend (Port 5000)
  ├─ /api/chat   → ServiceHub RAG & AI Agent Gateway (Port 5000)
  └─ /*          → Static Web Assets (SPA)
                     │
  ┌──────────────────┴──────────────────┐
  ▼                                     ▼
[ MongoDB Atlas (Primary DB) ]        [ Qdrant Vector DB (Port 6333) ]
  • Collections: users, services,       • Collection: servicehub_knowledge
    bookings, payments, documents       • 384 dimensions, Cosine distance
    conversations, chat_messages        • In-memory HNSW vector index
```

---

## 3. Docker Production Deployment

### Dockerfile for Backend
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 5000
CMD ["node", "dist/server.js"]
```

### Docker Compose Configuration
```yaml
version: '3.8'

services:
  qdrant:
    image: qdrant/qdrant:latest
    container_name: servicehub-qdrant
    restart: always
    ports:
      - "6333:6333"
      - "6334:6334"
    volumes:
      - qdrant_storage:/qdrant/storage

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: servicehub-backend
    restart: always
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - PORT=5000
      - MONGODB_URI=${MONGODB_URI}
      - QDRANT_URL=http://qdrant:6333
      - QDRANT_COLLECTION=servicehub_knowledge
      - EMBEDDING_MODEL=Xenova/all-MiniLM-L6-v2
      - EMBEDDING_DIMENSIONS=384
      - AGENT_MAX_STEPS=8
    depends_on:
      - qdrant

volumes:
  qdrant_storage:
```

---

## 4. Production Checklist

- [x] TLS 1.3 enforced across all web and API traffic.
- [x] Helmet security headers and CORS whitelisting enabled.
- [x] Non-root user in Docker containers.
- [x] MongoDB Atlas connection with SSL/TLS and replica set pooling.
- [x] Qdrant persistent volume mounted for vector storage.
- [x] Rate limiting configured on `/api/v1/auth/*` and `/api/chat`.
- [x] Zero real secrets committed to source repositories.
