import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { embeddingService } from '../src/services/embeddingService.js';
import { qdrantService } from '../src/services/qdrantService.js';
import { knowledgeService } from '../src/services/knowledgeService.js';
import { KnowledgeDocumentModel } from '../src/models/KnowledgeDocument.js';
import { faqService } from '../src/services/faqService.js';
import { ragService } from '../src/services/ragService.js';

describe('RAG Pipeline & Qdrant Vector Search Test Suite', () => {
  const testDocFilename = `test_policy_${Date.now()}.txt`;
  let ingestedDocId: string;
  let testChecksum: string;

  before(async () => {
    await connectDB();
    await embeddingService.initialize();
    await qdrantService.initializeCollection();
  });

  after(async () => {
    if (ingestedDocId) {
      await knowledgeService.deleteDocument(ingestedDocId);
    }
    await KnowledgeDocumentModel.deleteMany({ filename: testDocFilename });
    await disconnectDB();
  });

  // 1. EMBEDDINGS MODEL VERIFICATION
  it('1. should generate exactly 384-dimensional local embeddings via Transformers.js', async () => {
    const text = 'ServiceHub guarantees verified technicians and transparent doorstep pricing.';
    const vector = await embeddingService.embedText(text);

    assert.ok(Array.isArray(vector), 'Vector must be an array');
    assert.equal(vector.length, 384, 'Embedding dimension must be exactly 384');
    assert.ok(typeof vector[0] === 'number', 'Vector components must be numbers');
  });

  // 2. DOCUMENT INGESTION & CHUNKING (TXT / MD / JSON)
  it('2. should ingest, chunk, embed, and store document in Qdrant with SHA-256 checksum', async () => {
    const sampleContent = `
# ServiceHub Emergency Plumbing Policy
ServiceHub provides 24/7 rapid emergency plumbing services across all Tier-1 and Tier-2 Indian cities.
Emergency technicians arrive within 45 minutes of booking confirmation.
All pipe repairs, joint sealing, and water tank overflow fixes include a 30-day rework warranty.
If water damage occurs during authorized service, it is covered under the Rs 10,000 ServiceHub Guarantee.
`;
    const buffer = Buffer.from(sampleContent, 'utf-8');

    const result = await knowledgeService.ingestDocument(
      buffer,
      testDocFilename,
      'text/plain'
    );

    assert.ok(result._id, 'Document must be persisted to MongoDB');
    assert.equal(result.originalName, testDocFilename);
    assert.equal(result.status, 'INDEXED');
    assert.ok(result.chunkCount >= 1, 'Document must be split into chunks');
    assert.ok(result.checksum, 'SHA-256 checksum must be computed');
    ingestedDocId = result._id.toString();
    testChecksum = result.checksum;
  });

  // 3. DUPLICATE INGESTION DETECTION VIA CHECKSUM
  it('3. should detect duplicate document via SHA-256 checksum and return existing indexed record', async () => {
    const sampleContent = `
# ServiceHub Emergency Plumbing Policy
ServiceHub provides 24/7 rapid emergency plumbing services across all Tier-1 and Tier-2 Indian cities.
Emergency technicians arrive within 45 minutes of booking confirmation.
All pipe repairs, joint sealing, and water tank overflow fixes include a 30-day rework warranty.
If water damage occurs during authorized service, it is covered under the Rs 10,000 ServiceHub Guarantee.
`;
    const buffer = Buffer.from(sampleContent, 'utf-8');

    const duplicateResult = await knowledgeService.ingestDocument(
      buffer,
      'duplicate_' + testDocFilename,
      'text/plain'
    );

    assert.equal(duplicateResult._id.toString(), ingestedDocId, 'Must return identical document ID');
    assert.equal(duplicateResult.checksum, testChecksum, 'Checksums must match');
    assert.equal(duplicateResult.status, 'INDEXED');
  });

  // 4. VECTOR RETRIEVAL & GROUNDING
  it('4. should retrieve relevant vector chunks from Qdrant with cosine similarity score', async () => {
    const query = 'emergency plumbing 45 minutes rework warranty';
    const queryVector = await embeddingService.embedText(query);
    const searchResults = await qdrantService.search(queryVector, 3, 0.4);

    assert.ok(searchResults.length > 0, 'Must return at least 1 relevant chunk');
    const topResult = searchResults[0];
    assert.ok(topResult.score >= 0.4, 'Cosine similarity score must be above threshold');
    assert.ok(topResult.payload.content.includes('plumbing') || topResult.payload.content.includes('warranty'));
    assert.ok(topResult.payload.documentId, 'Chunk must preserve documentId metadata');
    assert.ok(topResult.payload.checksum, 'Chunk must preserve checksum metadata');
  });

  // 5. DETERMINISTIC FAST-PATH FAQ LOOKUP
  it('5. should execute fast-path FAQ lookup bypassing LLM and Qdrant', async () => {
    const result = await faqService.lookup('What is the ServiceHub guarantee?');
    assert.equal(result.hit, true);
    assert.ok(result.answer?.includes('10,000'));
    assert.ok(result.confidence && result.confidence >= 0.7);
  });

  // 6. PIPELINE ROUTING: GIBBERISH & GREETING
  it('6. should route greeting and gibberish without calling LLM', async () => {
    const greetingRes = await ragService.processMessage('Hello', { sessionId: 'test_pipe_sess' });
    assert.equal(greetingRes.route, 'GREETING');
    assert.equal(greetingRes.intent, 'GREETING');

    const gibberishRes = await ragService.processMessage('ahdkbafblHb', { sessionId: 'test_pipe_sess' });
    assert.equal(gibberishRes.route, 'GIBBERISH');
    assert.equal(gibberishRes.intent, 'GIBBERISH');
  });
});
