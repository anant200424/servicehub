import { embeddingService } from '../backend/dist/services/embeddingService.js';
import { qdrantService } from '../backend/dist/services/qdrantService.js';
import { env } from '../backend/dist/config/env.js';

async function debug() {
  await embeddingService.initialize();
  await qdrantService.initializeCollection();

  const query = 'What is the cancellation and refund policy on ServiceHub?';
  const vector = await embeddingService.embedText(query);

  console.log('env.RAG_MIN_SCORE:', env.RAG_MIN_SCORE);
  console.log('env.RAG_TOP_K:', env.RAG_TOP_K);

  const results = await qdrantService.search(vector, 5, 0.65);
  console.log('Search results length (with minScore 0.65):', results.length);
  for (const r of results) {
    console.log(`- Score: ${r.score} | Doc: ${r.payload?.documentName}`);
  }

  const resultsLow = await qdrantService.search(vector, 5, 0.45);
  console.log('Search results length (with minScore 0.45):', resultsLow.length);
  for (const r of resultsLow) {
    console.log(`- Score: ${r.score} | Doc: ${r.payload?.documentName}`);
  }
}

debug().catch(console.error);
