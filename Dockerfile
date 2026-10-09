# Multi-stage production Dockerfile for ServiceHub Enterprise Platform
FROM node:22-alpine AS builder

WORKDIR /app

# Copy workspace package manifests
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY web/package*.json ./web/

# Install workspace, backend and web dependencies
RUN npm ci && \
    cd backend && npm ci && cd .. && \
    cd web && npm ci && cd ..

# Copy source code
COPY backend/ ./backend/
COPY web/ ./web/

# Build backend and frontend distribution bundles
RUN npm run build:backend && \
    npm run build:web

# Production runner stage
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Copy manifests and install production-only backend dependencies
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --only=production && cd ..

# Copy compiled backend and frontend assets
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/web/dist ./web/dist

USER node

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/health || exit 1

CMD ["node", "backend/dist/server.js"]
