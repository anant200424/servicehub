import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
// Reliable multi-path .env resolution across repo root, backend folder, and current working directory
const currentDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
const possibleEnvPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), 'backend', '.env'),
  path.resolve(currentDir, '../../.env'),
  path.resolve(currentDir, '../../../.env'),
];

for (const envPath of possibleEnvPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    break;
  }
}

export const env = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  API_PREFIX: process.env.API_PREFIX || '/api/v1',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/servicehub',
  USE_MEMORY_DB: process.env.USE_MEMORY_DB === 'true',

  // Authentication & Dual JWT Security
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET || 'dev_super_secret_access_jwt_key_servicehub_2026_x918',
  ACCESS_TOKEN_EXPIRATION: process.env.ACCESS_TOKEN_EXPIRATION || '15m',
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || 'dev_super_secret_refresh_jwt_key_servicehub_2026_m829',
  REFRESH_TOKEN_EXPIRATION: process.env.REFRESH_TOKEN_EXPIRATION || '7d',
  ALLOWED_ORIGINS: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:8081')
    .split(',')
    .map((o) => o.trim()),

  // Payload Transit Encryption (AES-256-GCM)
  PAYLOAD_ENCRYPTION_KEY: process.env.PAYLOAD_ENCRYPTION_KEY || 'servicehub-enterprise-aes-key-2026',

  // Payment Gateway (Razorpay)
  PAYMENT_GATEWAY: process.env.PAYMENT_GATEWAY || 'RAZORPAY',
  PAYMENT_KEY_ID: process.env.PAYMENT_KEY_ID || 'rzp_test_servicehub2026',
  PAYMENT_KEY_SECRET: process.env.PAYMENT_KEY_SECRET || 'rzp_secret_servicehub2026',
  PAYMENT_WEBHOOK_SECRET: process.env.PAYMENT_WEBHOOK_SECRET || 'whsec_servicehub2026',

  // Email Service (SMTP fallback + Gmail REST API for hosts where outbound SMTP is blocked)
  SMTP_HOST: process.env.SMTP_HOST || '',
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
  SMTP_SECURE: process.env.SMTP_SECURE === 'true',
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM: process.env.SMTP_FROM || 'no-reply@servicehub.com',
  GMAIL_CLIENT_ID: process.env.GMAIL_CLIENT_ID || '',
  GMAIL_CLIENT_SECRET: process.env.GMAIL_CLIENT_SECRET || '',
  GMAIL_REFRESH_TOKEN: process.env.GMAIL_REFRESH_TOKEN || '',
  GMAIL_FROM_EMAIL: process.env.GMAIL_FROM_EMAIL || '',

  // SMS Gateway
  FAST2SMS_API_KEY: process.env.FAST2SMS_API_KEY || '',

  // Qdrant Vector Database
  QDRANT_URL: process.env.QDRANT_URL || 'http://localhost:6333',
  QDRANT_API_KEY: process.env.QDRANT_API_KEY || '',
  QDRANT_COLLECTION: process.env.QDRANT_COLLECTION || 'servicehub_knowledge',

  // Ollama Local / Cloud LLM (cloud uses https://ollama.com + OLLAMA_API_KEY)
  OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
  OLLAMA_MODEL: process.env.OLLAMA_MODEL || 'qwen3:4b',
  OLLAMA_API_KEY: process.env.OLLAMA_API_KEY || '',

  // Google Gemini (OpenAI-compatible endpoint) - preferred hosted LLM when key is set
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  LLM_PROVIDER: (process.env.LLM_PROVIDER || 'auto').toLowerCase(),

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

  // Jina AI Reranker & Guardrails
  JINA_API_KEY: process.env.JINA_API_KEY || '',
  JINA_RERANKER_MODEL: process.env.JINA_RERANKER_MODEL || 'jina-reranker-v2-base-multilingual',
  RERANKER_TOP_N: parseInt(process.env.RERANKER_TOP_N || '3', 10),

  // Optional Cache
  REDIS_URL: process.env.REDIS_URL || '',

  // Cloudinary (Image & Media CDN)
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  CLOUDINARY_URL: process.env.CLOUDINARY_URL || '',
};

export interface EnvValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Authoritative Environment & Secrets Validation
 * Fail-fast in production if required credentials are missing or default.
 * Safe in development and test environments.
 */
export function validateEnv(options: { failOnError?: boolean; customEnv?: typeof env } = {}): EnvValidationResult {
  const targetEnv = options.customEnv || env;
  const failOnError = options.failOnError ?? true;
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. TEST MODE: Always permit explicit test mocks
  if (targetEnv.NODE_ENV === 'test') {
    return { isValid: true, errors: [], warnings: [] };
  }

  // Known development fallback patterns that must NEVER be used in production
  const INSECURE_JWT_SECRETS = [
    'dev_super_secret_access_jwt_key_servicehub_2026_x918',
    'dev_super_secret_refresh_jwt_key_servicehub_2026_m829',
    'enterprise_servicehub_access_jwt_secret_2026',
    'enterprise_servicehub_refresh_jwt_secret_2026',
    'secret',
    'jwt_secret',
    'changeme',
    'password',
    'admin',
    '123456',
    'test',
  ];

  const INSECURE_PAYMENT_SECRETS = [
    'rzp_test_servicehub2026',
    'rzp_secret_servicehub2026',
    'whsec_servicehub2026',
    'dev_secret_key_12345678901234567890',
    'webhook_secret_key',
    'test',
    'secret',
  ];

  // 2. PRODUCTION HARDENING: Strict Fail-Fast Validation
  if (targetEnv.NODE_ENV === 'production') {
    // 2.1 Database (Mandatory)
    const rawMongoUri = targetEnv.MONGODB_URI || '';
    if (!rawMongoUri.trim()) {
      errors.push('MONGODB_URI must be provided in production.');
    } else if (
      rawMongoUri.includes('localhost') ||
      rawMongoUri.includes('127.0.0.1')
    ) {
      errors.push('MONGODB_URI in production must not point to localhost or 127.0.0.1.');
    }

    if (targetEnv.USE_MEMORY_DB) {
      errors.push('USE_MEMORY_DB cannot be enabled in production.');
    }

    // 2.2 JWT Access Secret (Mandatory)
    const rawAccess = targetEnv.ACCESS_TOKEN_SECRET || '';
    if (!rawAccess.trim()) {
      errors.push('ACCESS_TOKEN_SECRET is required in production.');
    } else if (INSECURE_JWT_SECRETS.includes(rawAccess.trim())) {
      errors.push('ACCESS_TOKEN_SECRET is using an insecure development or sample fallback secret.');
    } else if (rawAccess.length < 32) {
      errors.push('ACCESS_TOKEN_SECRET must have at least 32 characters of entropy in production.');
    }

    // 2.3 JWT Refresh Secret (Mandatory)
    const rawRefresh = targetEnv.REFRESH_TOKEN_SECRET || '';
    if (!rawRefresh.trim()) {
      errors.push('REFRESH_TOKEN_SECRET is required in production.');
    } else if (INSECURE_JWT_SECRETS.includes(rawRefresh.trim())) {
      errors.push('REFRESH_TOKEN_SECRET is using an insecure development or sample fallback secret.');
    } else if (rawRefresh.length < 32) {
      errors.push('REFRESH_TOKEN_SECRET must have at least 32 characters of entropy in production.');
    } else if (rawRefresh === rawAccess) {
      errors.push('ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be distinct keys.');
    }

    // 2.4 Payment Credentials (Conditional: only when Razorpay is enabled)
    if (targetEnv.PAYMENT_GATEWAY === 'RAZORPAY') {
      const rawKeyId = targetEnv.PAYMENT_KEY_ID || '';
      const rawKeySecret = targetEnv.PAYMENT_KEY_SECRET || '';
      const rawWebhookSecret = targetEnv.PAYMENT_WEBHOOK_SECRET || '';

      if (!rawKeyId.trim() || INSECURE_PAYMENT_SECRETS.includes(rawKeyId.trim())) {
        errors.push('PAYMENT_KEY_ID must be configured with a valid Razorpay API Key in production.');
      }
      if (!rawKeySecret.trim() || INSECURE_PAYMENT_SECRETS.includes(rawKeySecret.trim())) {
        errors.push('PAYMENT_KEY_SECRET must be configured with a valid Razorpay Secret in production.');
      }
      if (!rawWebhookSecret.trim() || INSECURE_PAYMENT_SECRETS.includes(rawWebhookSecret.trim())) {
        errors.push('PAYMENT_WEBHOOK_SECRET must be configured with a valid Razorpay Webhook Secret in production.');
      }
    }

    // 2.5 SMTP / Gmail API Credentials (Conditional: only validated when configured)
    if (targetEnv.SMTP_HOST || targetEnv.SMTP_USER) {
      if (!targetEnv.SMTP_PASS || !targetEnv.SMTP_PASS.trim()) {
        errors.push('SMTP_PASS is required when SMTP_HOST or SMTP_USER is configured.');
      }
    }

    const gmailApiVars = [
      targetEnv.GMAIL_CLIENT_ID,
      targetEnv.GMAIL_CLIENT_SECRET,
      targetEnv.GMAIL_REFRESH_TOKEN,
    ];
    if (gmailApiVars.some((value) => Boolean(value && value.trim()))) {
      if (!targetEnv.GMAIL_CLIENT_ID?.trim() || !targetEnv.GMAIL_CLIENT_SECRET?.trim() || !targetEnv.GMAIL_REFRESH_TOKEN?.trim()) {
        errors.push('GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET and GMAIL_REFRESH_TOKEN must all be configured when Gmail API email delivery is enabled.');
      }
    }
  } else {
    // 3. DEVELOPMENT ADVISORY (Non-fatal warnings)
    if (INSECURE_JWT_SECRETS.includes(targetEnv.ACCESS_TOKEN_SECRET)) {
      warnings.push('[DEV WARNING] ACCESS_TOKEN_SECRET is using a default development secret.');
    }
    if (INSECURE_JWT_SECRETS.includes(targetEnv.REFRESH_TOKEN_SECRET)) {
      warnings.push('[DEV WARNING] REFRESH_TOKEN_SECRET is using a default development secret.');
    }
  }

  const isValid = errors.length === 0;

  if (!isValid && failOnError && targetEnv.NODE_ENV === 'production') {
    console.error('\n================================================================================');
    console.error(' [FATAL] [SECURITY] Production environment validation failed:');
    errors.forEach((err, idx) => console.error(`   ${idx + 1}. ${err}`));
    console.error(' Server startup aborted. Set required environment variables before deploying.');
    console.error('================================================================================\n');
    throw new Error(`Production environment configuration validation failed (${errors.length} error(s)).`);
  }

  return { isValid, errors, warnings };
}


