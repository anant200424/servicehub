import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const env = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  API_PREFIX: process.env.API_PREFIX || '/api/v1',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/servicehub',
  USE_MEMORY_DB: process.env.USE_MEMORY_DB === 'true',
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET || 'dev_super_secret_access_jwt_key_servicehub_2026_x918',
  ACCESS_TOKEN_EXPIRATION: process.env.ACCESS_TOKEN_EXPIRATION || '15m',
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || 'dev_super_secret_refresh_jwt_key_servicehub_2026_m829',
  REFRESH_TOKEN_EXPIRATION: process.env.REFRESH_TOKEN_EXPIRATION || '7d',
  ALLOWED_ORIGINS: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:8081')
    .split(',')
    .map(o => o.trim()),
  PAYMENT_GATEWAY: process.env.PAYMENT_GATEWAY || 'RAZORPAY',
  PAYMENT_KEY_ID: process.env.PAYMENT_KEY_ID || 'rzp_test_servicehub2026',
  PAYMENT_KEY_SECRET: process.env.PAYMENT_KEY_SECRET || 'rzp_secret_servicehub2026',
  PAYMENT_WEBHOOK_SECRET: process.env.PAYMENT_WEBHOOK_SECRET || 'whsec_servicehub2026',

  // Qdrant Vector Database
  QDRANT_URL: process.env.QDRANT_URL || 'http://localhost:6333',
  QDRANT_API_KEY: process.env.QDRANT_API_KEY || '',
  QDRANT_COLLECTION: process.env.QDRANT_COLLECTION || 'servicehub_knowledge',

  // Ollama Local LLM
  OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  OLLAMA_MODEL: process.env.OLLAMA_MODEL || 'qwen3:4b',

  // Embeddings Configuration
  EMBEDDING_MODEL: process.env.EMBEDDING_MODEL || 'Xenova/all-MiniLM-L6-v2',
  EMBEDDING_DIMENSIONS: parseInt(process.env.EMBEDDING_DIMENSIONS || '384', 10),

  // RAG Search & Chunking Thresholds
  RAG_TOP_K: parseInt(process.env.RAG_TOP_K || '5', 10),
  RAG_MIN_SCORE: parseFloat(process.env.RAG_MIN_SCORE || '0.42'),
  RAG_CHUNK_SIZE: parseInt(process.env.RAG_CHUNK_SIZE || '1000', 10),
  RAG_CHUNK_OVERLAP: parseInt(process.env.RAG_CHUNK_OVERLAP || '150', 10),

  // Document Upload Constraints
  MAX_DOCUMENT_SIZE_MB: parseInt(process.env.MAX_DOCUMENT_SIZE_MB || '10', 10),

  // AI Agent Configuration
  AGENT_MAX_STEPS: parseInt(process.env.AGENT_MAX_STEPS || '8', 10),

  // Voice Speech Integration
  VOICE_ENABLED: process.env.VOICE_ENABLED !== 'false',

  // Optional Cache
  REDIS_URL: process.env.REDIS_URL || '',
};
