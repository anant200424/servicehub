import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { knowledgeService } from '../services/knowledgeService.js';
import { qdrantService } from '../services/qdrantService.js';
import { KnowledgeDocumentModel } from '../models/KnowledgeDocument.js';

async function main() {
  console.log('[IngestMaster] Connecting to database...');
  await connectDB();

  try {
    // 1. Ensure Qdrant collection exists
    await qdrantService.initializeCollection();

    // 2. Read the master knowledge file
    const masterPath = path.resolve(process.cwd(), 'data', 'knowledge_uploads', 'SERVICEHUB_ENTERPRISE_MASTER_KNOWLEDGE.md');
    if (!fs.existsSync(masterPath)) {
      throw new Error(`Master knowledge file not found at ${masterPath}`);
    }

    const fileBuffer = await fs.promises.readFile(masterPath);
    const filename = 'SERVICEHUB_ENTERPRISE_MASTER_KNOWLEDGE.md';

    console.log(`[IngestMaster] Ingesting master document: ${filename} (${fileBuffer.length} bytes)...`);

    // Clean up any older version of this specific document in MongoDB & Qdrant
    const oldDocs = await KnowledgeDocumentModel.find({ originalName: filename });
    for (const oldDoc of oldDocs) {
      console.log(`[IngestMaster] Removing previous index for [${oldDoc.name}] (${oldDoc._id})...`);
      try {
        await qdrantService.deletePointsByDocumentId(oldDoc._id.toString());
      } catch (err) {
        console.warn('[IngestMaster] Qdrant cleanup notice:', err);
      }
      await KnowledgeDocumentModel.deleteOne({ _id: oldDoc._id });
    }

    // 3. Ingest document via knowledgeService
    const doc = await knowledgeService.ingestDocument(
      fileBuffer,
      filename,
      'text/markdown'
    );

    console.log(`\n🎉 [IngestMaster] Master Knowledge Document successfully ingested and permanently indexed!`);
    console.log(`• Document ID: ${doc._id}`);
    console.log(`• Document Name: ${doc.name}`);
    console.log(`• Status: ${doc.status}`);
    console.log(`• Total Chunks Indexed: ${doc.chunkCount}`);
    console.log(`• Checksum: ${doc.checksum}`);
  } catch (error) {
    console.error('[IngestMaster] Ingestion failed:', error);
  } finally {
    await disconnectDB();
    process.exit(0);
  }
}

main();
