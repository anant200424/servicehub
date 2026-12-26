import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env, validateEnv } from './config/env.js';

async function bootstrap() {
  try {
    // 0. Enforce Environment & Secret Security Validation (Fail fast in production)
    validateEnv();

    console.log('[Bootstrap] Initializing ServiceHub backend server...');
    await connectDB();

    // Auto-seed if database is freshly spun up in non-production environments
    const { CategoryModel } = await import('./models/Category.js');
    const { UserModel } = await import('./models/User.js');
    const [categoryCount, clientUser] = await Promise.all([
      CategoryModel.countDocuments(),
      UserModel.findOne({ email: 'client@servicehub.com' }),
    ]);

    if ((categoryCount === 0 || !clientUser) && env.NODE_ENV !== 'production') {
      console.log('[Bootstrap] Incomplete or unseeded development database detected. Auto-seeding initial categories, services, and accounts...');
      const { seedDatabase } = await import('./seeds/seed.js');
      await seedDatabase(false);
      console.log('[Bootstrap] Initial database auto-seed complete.');
    }

    // Initialize Qdrant Collection & Embedding Pipeline
    try {
      const { qdrantService } = await import('./services/qdrantService.js');
      await qdrantService.initializeCollection();
    } catch (qErr) {
      console.warn('[Bootstrap] Qdrant initialization notice (will retry on first search):', qErr);
    }

    try {
      const { embeddingService } = await import('./services/embeddingService.js');
      await embeddingService.initialize();
    } catch (embErr) {
      console.warn('[Bootstrap] Embedding warmup notice:', embErr);
    }

    // Seed authoritative FAQs and verified ServiceHub knowledge base
    try {
      const { faqService } = await import('./services/faqService.js');
      await faqService.seedInitialFAQs();
      const { knowledgeService } = await import('./services/knowledgeService.js');
      await knowledgeService.seedInitialKnowledge();
      // If the vector database is empty (fresh cluster) but documents are already INDEXED in MongoDB,
      // rebuild the embeddings into Qdrant automatically.
      await knowledgeService.ensureVectorIndexSeeded();
    } catch (seedErr) {
      console.warn('[Bootstrap] Knowledge seed notice:', seedErr);
    }

    // Connect Redis / Valkey cache (fails open if unavailable)
    try {
      const { redisService } = await import('./services/redisService.js');
      await redisService.connect();
    } catch (redisErr) {
      console.warn('[Bootstrap] Redis cache notice:', redisErr);
    }

    const app = createApp();
    const server = app.listen(env.PORT, () => {
      console.log(`[Server] ServiceHub Enterprise API running in [${env.NODE_ENV}] mode on port ${env.PORT}`);
      console.log(`[Server] Health check available at http://localhost:${env.PORT}/health`);
      console.log(`[Server] API v1 base path: http://localhost:${env.PORT}${env.API_PREFIX}`);
      console.log(`[Server] RAG Chatbot available at http://localhost:${env.PORT}/api/chat`);
    });


    const shutdown = async (signal: string) => {
      console.log(`\n[Server] Received ${signal}. Initiating graceful shutdown...`);
      server.close(async () => {
        console.log('[Server] HTTP server closed.');
        const { redisService } = await import('./services/redisService.js');
        await redisService.disconnect();
        await disconnectDB();
        process.exit(0);
      });

      // Force exit after 10s if graceful shutdown hangs
      setTimeout(() => {
        console.error('[Server] Graceful shutdown timed out. Forcing exit.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('[Bootstrap] Fatal startup failure:', error);
    process.exit(1);
  }
}

bootstrap();
