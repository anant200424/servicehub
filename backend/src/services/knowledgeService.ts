import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { KnowledgeDocumentModel, IKnowledgeDocument } from '../models/KnowledgeDocument.js';
import { documentParserService } from './documentParserService.js';
import { chunkingService } from './chunkingService.js';
import { embeddingService } from './embeddingService.js';
import { qdrantService, IQdrantPoint } from './qdrantService.js';
import { ChatCacheModel } from '../models/ChatCache.js';

export class KnowledgeService {
  private static instance: KnowledgeService | null = null;
  private uploadDir: string;

  private constructor() {
    this.uploadDir = path.resolve(process.cwd(), 'data', 'knowledge_uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  public static getInstance(): KnowledgeService {
    if (!KnowledgeService.instance) {
      KnowledgeService.instance = new KnowledgeService();
    }
    return KnowledgeService.instance;
  }

  /**
   * Complete Ingestion Pipeline for Uploaded Documents (PDF, TXT, MD, JSON)
   */
  public async ingestDocument(
    fileBuffer: Buffer,
    originalFilename: string,
    mimeType: string,
    uploadedByUserId?: string
  ): Promise<IKnowledgeDocument> {
    const filename = path.basename(originalFilename);
    console.log(`[KnowledgeService] Starting ingestion for [${filename}] (${fileBuffer.length} bytes)...`);

    // 1. Parse & Validate Document
    const parsed = await documentParserService.parseBuffer(fileBuffer, filename, mimeType);

    // 2. Check for duplicate content using checksum
    const existingDoc = await KnowledgeDocumentModel.findOne({
      checksum: parsed.checksum,
      status: 'INDEXED',
    });

    if (existingDoc) {
      console.log(`[KnowledgeService] Duplicate document detected with checksum [${parsed.checksum}]. Returning existing document.`);
      return existingDoc;
    }

    // 3. Save physical file copy for re-indexing capability
    const safeStorageName = `${Date.now()}_${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const storagePath = path.join(this.uploadDir, safeStorageName);
    await fs.promises.writeFile(storagePath, fileBuffer);

    // 4. Create Initial MongoDB Record (Status: PROCESSING)
    const docRecord = await KnowledgeDocumentModel.create({
      name: filename.replace(/\.[^/.]+$/, ''),
      originalName: filename,
      mimeType,
      size: fileBuffer.length,
      sourceType: parsed.sourceType,
      status: 'PROCESSING',
      version: 1,
      checksum: parsed.checksum,
      chunkCount: 0,
      uploadedBy: uploadedByUserId ? new mongoose.Types.ObjectId(uploadedByUserId) : undefined,
      filePath: storagePath,
    });

    try {
      // 5. Deterministic Chunking (preserving page boundaries for PDFs)
      const allChunks: Array<{
        chunkIndex: number;
        content: string;
        page?: number;
        title?: string;
      }> = [];

      let globalChunkIndex = 0;
      for (const page of parsed.pages) {
        const pageChunks = chunkingService.chunkText(page.text, page.pageNumber, docRecord.name);
        for (const ch of pageChunks) {
          allChunks.push({
            chunkIndex: globalChunkIndex++,
            content: ch.content,
            page: ch.page,
            title: ch.title || docRecord.name,
          });
        }
      }

      if (allChunks.length === 0) {
        throw new Error('Document contains no extractable or chunkable text content.');
      }

      console.log(`[KnowledgeService] Extracted ${allChunks.length} chunks from [${filename}]. Generating vector embeddings...`);

      // 6. Batch Embeddings Generation
      const chunkTexts = allChunks.map((c) => c.content);
      const embeddings = await embeddingService.embedBatch(chunkTexts, 16);

      // 7. Format Qdrant Points
      const qdrantPoints: IQdrantPoint[] = allChunks.map((chunk, idx) => {
        const pointId = crypto
          .createHash('md5')
          .update(`${docRecord.id}_chunk_${chunk.chunkIndex}`)
          .digest('hex');

        // Form UUID from MD5 hash to comply with Qdrant UUID point requirements
        const uuidPointId = `${pointId.slice(0, 8)}-${pointId.slice(8, 12)}-${pointId.slice(12, 16)}-${pointId.slice(16, 20)}-${pointId.slice(20, 32)}`;

        return {
          id: uuidPointId,
          vector: embeddings[idx],
          payload: {
            documentId: docRecord.id,
            documentName: docRecord.originalName,
            content: chunk.content,
            page: chunk.page,
            chunkIndex: chunk.chunkIndex,
            sourceType: docRecord.sourceType,
            category: 'KNOWLEDGE_BASE',
            title: chunk.title || docRecord.name,
            checksum: docRecord.checksum,
          },
        };
      });

      // 8. Upsert Vectors to Qdrant
      await qdrantService.upsertPoints(qdrantPoints);

      // 9. Update MongoDB Record to INDEXED
      docRecord.status = 'INDEXED';
      docRecord.chunkCount = allChunks.length;
      docRecord.processingError = null;
      await docRecord.save();

      console.log(`[KnowledgeService] Document [${filename}] successfully INDEXED with ${allChunks.length} vectors in Qdrant.`);
      return docRecord;
    } catch (err: any) {
      docRecord.status = 'FAILED';
      docRecord.processingError = err.message || 'Unknown processing error';
      await docRecord.save();
      console.error(`[KnowledgeService] Ingestion failed for [${filename}]:`, err);
      throw err;
    }
  }

  /**
   * Re-indexing Pipeline (Idempotent)
   */
  public async reindexDocument(documentId: string): Promise<IKnowledgeDocument> {
    const doc = await KnowledgeDocumentModel.findById(documentId);
    if (!doc) {
      throw new Error(`Knowledge document with ID [${documentId}] not found.`);
    }

    if (!doc.filePath || !fs.existsSync(doc.filePath)) {
      throw new Error(`Original document source file for [${doc.originalName}] is missing from disk.`);
    }

    console.log(`[KnowledgeService] Initiating reindex for [${doc.originalName}] (ID: ${documentId})...`);

    // 1. Mark status PROCESSING
    doc.status = 'PROCESSING';
    await doc.save();

    try {
      // 2. Delete existing points from Qdrant
      await qdrantService.deletePointsByDocumentId(doc.id);

      // 3. Read file buffer
      const buffer = await fs.promises.readFile(doc.filePath);

      // 4. Parse document
      const parsed = await documentParserService.parseBuffer(buffer, doc.originalName, doc.mimeType);

      // 5. Chunk document
      const allChunks: Array<{
        chunkIndex: number;
        content: string;
        page?: number;
        title?: string;
      }> = [];

      let globalChunkIndex = 0;
      for (const page of parsed.pages) {
        const pageChunks = chunkingService.chunkText(page.text, page.pageNumber, doc.name);
        for (const ch of pageChunks) {
          allChunks.push({
            chunkIndex: globalChunkIndex++,
            content: ch.content,
            page: ch.page,
            title: ch.title || doc.name,
          });
        }
      }

      // 6. Embed and Upsert
      const chunkTexts = allChunks.map((c) => c.content);
      const embeddings = await embeddingService.embedBatch(chunkTexts, 16);

      const qdrantPoints: IQdrantPoint[] = allChunks.map((chunk, idx) => {
        const pointId = crypto
          .createHash('md5')
          .update(`${doc.id}_chunk_${chunk.chunkIndex}`)
          .digest('hex');
        const uuidPointId = `${pointId.slice(0, 8)}-${pointId.slice(8, 12)}-${pointId.slice(12, 16)}-${pointId.slice(16, 20)}-${pointId.slice(20, 32)}`;

        return {
          id: uuidPointId,
          vector: embeddings[idx],
          payload: {
            documentId: doc.id,
            documentName: doc.originalName,
            content: chunk.content,
            page: chunk.page,
            chunkIndex: chunk.chunkIndex,
            sourceType: doc.sourceType,
            category: 'KNOWLEDGE_BASE',
            title: chunk.title || doc.name,
            checksum: doc.checksum,
          },
        };
      });

      await qdrantService.upsertPoints(qdrantPoints);

      // 7. Invalidate cache
      await ChatCacheModel.deleteMany({});

      // 8. Update Document Status
      doc.status = 'INDEXED';
      doc.version += 1;
      doc.chunkCount = allChunks.length;
      doc.processingError = null;
      await doc.save();

      console.log(`[KnowledgeService] Document [${doc.originalName}] reindexed successfully (${allChunks.length} chunks).`);
      return doc;
    } catch (err: any) {
      doc.status = 'FAILED';
      doc.processingError = err.message || 'Re-indexing failed';
      await doc.save();
      throw err;
    }
  }

  /**
   * Delete Document Pipeline (Guaranteed No Orphan Vectors)
   */
  public async deleteDocument(documentId: string): Promise<boolean> {
    const doc = await KnowledgeDocumentModel.findById(documentId);
    if (!doc) {
      throw new Error(`Knowledge document with ID [${documentId}] not found.`);
    }

    console.log(`[KnowledgeService] Deleting knowledge document [${doc.originalName}]...`);

    // 1. Mark status DELETING
    doc.status = 'DELETING';
    await doc.save();

    try {
      // 2. Delete all vectors from Qdrant by documentId filter
      await qdrantService.deletePointsByDocumentId(doc.id);

      // 3. Remove physical file from disk
      if (doc.filePath && fs.existsSync(doc.filePath)) {
        await fs.promises.unlink(doc.filePath).catch(() => {});
      }

      // 4. Invalidate chat cache
      await ChatCacheModel.deleteMany({});

      // 5. Remove MongoDB metadata
      await KnowledgeDocumentModel.findByIdAndDelete(doc.id);

      console.log(`[KnowledgeService] Successfully deleted document [${doc.originalName}] and cleaned vector points.`);
      return true;
    } catch (err: any) {
      doc.status = 'FAILED';
      doc.processingError = `Deletion failed: ${err.message}`;
      await doc.save();
      throw err;
    }
  }

  /**
   * List Documents with Search & Pagination
   */
  public async listDocuments(options: {
    page?: number;
    limit?: number;
    search?: string;
    sourceType?: string;
    status?: string;
  }): Promise<{ documents: IKnowledgeDocument[]; total: number; page: number; pages: number }> {
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(50, options.limit || 20);
    const skip = (page - 1) * limit;

    const query: any = {};
    if (options.status) {
      query.status = options.status;
    }
    if (options.sourceType) {
      query.sourceType = options.sourceType;
    }
    if (options.search && options.search.trim()) {
      query.$or = [
        { name: { $regex: options.search.trim(), $options: 'i' } },
        { originalName: { $regex: options.search.trim(), $options: 'i' } },
      ];
    }

    const [documents, total] = await Promise.all([
      KnowledgeDocumentModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      KnowledgeDocumentModel.countDocuments(query),
    ]);

    return {
      documents,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  /**
   * Seed Initial Verified ServiceHub Knowledge
   */
  public async seedInitialKnowledge(): Promise<void> {
    const initialDocs = [
      {
        filename: 'servicehub_platform_overview.md',
        content: `# ServiceHub Enterprise Platform Overview

ServiceHub is India's leading on-demand doorstep home services platform operating across metropolitan regions including Bengaluru, Mumbai, Delhi NCR, Hyderabad, and Pune.

## Core Marketplace Principles
1. **Background-Verified Specialists**: Every specialist is Aadhaar-verified, criminal background checked, and trade-certified with 3+ years of experience.
2. **Transparent Upfront Pricing**: Fixed standardized base rates with platform convenience charges and statutory GST itemized before appointment confirmation.
3. **Escrow Protected Payments**: Customer funds are securely authorized via Razorpay and held in escrow until the customer shares their 4-digit verification OTP at service completion.
4. **₹10,000 In-Home Protection Guarantee**: Comprehensive coverage for accidental in-home property damage and a 30-day workmanship re-work guarantee.

## Operational Standards
- Same-day booking available with 2-hour arrival windows.
- Uniformed specialists equipped with sanitized professional toolkits.
- 24/7 dedicated customer assistance helpline at 1800-SERVICE-HUB (1800-737-8423).`,
      },
      {
        filename: 'servicehub_services_and_pricing_catalog.md',
        content: `# ServiceHub Verified Services & Transparent Pricing Catalog

All services feature authoritative fixed base pricing with zero hidden charges.

## 1. Plumbing Solutions
- **Tap & Leakage Repair**: ₹499 base rate. Includes inspection, washer/spindle replacement, and pressure leak sealing.
- **Drain Unclogging & Jet Clean**: ₹649 base rate. Heavy-duty motorized mechanical snaking for kitchen and bathroom drains.
- **Toilet & Sanitaryware Fitting**: ₹799 base rate. Western/Indian commode installation, cistern repair, flush valve overhaul.

## 2. Electrical & Appliance Engineering
- **Switchboard & Socket Installation**: ₹349 base rate. Modular switchboard replacement, earthing test, MCB fuse diagnostics.
- **Ceiling Fan Installation & Repair**: ₹399 base rate. Regulator repair, noise reduction, down-rod anchoring.
- **Geyser / Water Heater Repair**: ₹699 base rate. Heating element descaling, thermostat replacement, leakage arrest.

## 3. AC & Refrigeration Care
- **AC Deep Jet Foam Service**: ₹699 base rate. 360-degree indoor coil jet pump cleaning, outdoor condenser wash, airflow optimization.
- **AC Gas Leak Repair & Full Recharge**: ₹1,899 base rate. Nitrogen pressure testing, brazing, vacuumization, pure R32/R410A gas charging.
- **Complete AC Dismantle & Re-installation**: ₹1,499 base rate. Dual-unit unmounting, piping insulation, wall bracket fixing.

## 4. Deep Home Sanitization & Cleaning
- **1BHK Deep Cleaning**: ₹1,199 base rate. Single-disc floor scrubbing, kitchen degreasing, bathroom descaling.
- **2BHK Deep Cleaning**: ₹1,499 base rate. Complete residential sanitization including balcony, doors, and cabinet exteriors.
- **Sofa & Fabric Upholstery Shampoo**: ₹699 base rate. Wet extraction foam shampooing, stain removal, odor elimination.

## 5. Salon & Grooming at Home
- **Men's Haircut & Beard Sculpting**: ₹499 base rate. Single-use disposable apron, sterile scissors, neck cleanup.
- **Women's Fruit Glow Facial & Waxing**: ₹999 base rate. Herbal organic facial, full arms & legs honey wax, threading.`,
      },
      {
        filename: 'servicehub_cancellation_and_guarantee_policy.md',
        content: `# ServiceHub Customer Protection & Cancellation Policy

## Cancellation and Rescheduling Policy
1. **Free Cancellation Window**: Customers can cancel or reschedule any appointment without penalty up to **2 hours** prior to the scheduled slot time directly via the "My Bookings" dashboard.
2. **Instant 100% Refunds**: When cancelled within the free cancellation window, the entire authoritative amount is refunded instantly to the original payment source (UPI, Credit/Debit Card, or Netbanking).
3. **Late Cancellation Fee**: Cancellations within 2 hours of the slot incur a nominal ₹100 specialist compensation fee to cover technician transit costs.
4. **Specialist Delay Protection**: If a specialist arrives more than 30 minutes late without prior customer consent, the customer receives an automatic ₹150 convenience credit and the option to reschedule for free.

## The ₹10,000 In-Home Protection Guarantee
1. **Damage Reimbursement**: Up to ₹10,000 protection against accidental damage to customer fixtures, appliances, or premises during service execution.
2. **30-Day Free Re-work Warranty**: In the rare event a repaired appliance or plumbing joint fails within 30 days of completion, ServiceHub dispatches a senior master technician for complimentary re-work.
3. **Escrow Dispute Mediation**: If service quality fails to meet standardized benchmarks, payment remains frozen in escrow while dedicated support investigates the grievance.`,
      },
      {
        filename: 'servicehub_customer_guide_and_vendor_faq.md',
        content: `# ServiceHub Complete Customer Guide & Vendor Onboarding Manual

## How to Book a Doorstep Service Step-by-Step
1. **Browse Service Catalog**: Navigate to the services catalog and choose from Plumbing, Electrician, AC Repair, Cleaning, or Salon at Home.
2. **Select Hourly Time Slot**: Pick your preferred date and 2-hour arrival window that fits your schedule.
3. **Confirm Address**: Select your saved address or enter a new doorstep service location.
4. **Authoritative Digital Payment**: Pay upfront securely via Razorpay (UPI, Credit/Debit card, Netbanking). Funds are securely held in escrow until service completion.
5. **Receive 4-Digit Security OTP**: When the specialist arrives at your doorstep, verify their photo ID and share your completion OTP only when you are 100% satisfied with the work.

## How Service Providers and Vendors Join ServiceHub
1. **Registration**: Click "Join as Partner" or "Provider Register" to create an enterprise vendor profile.
2. **Document Verification (KYC)**: Upload Aadhaar card, PAN card, address proof, trade skill certifications, and trade license.
3. **Background Check**: ServiceHub conducts strict police background checks and in-person trade skill vetting.
4. **Activation**: Once verified by Platform Admins, providers receive orders directly on their Provider Dashboard with instant payout to their bank account.

## Document Upload and AI Knowledge Base SOP
- **Admin Document Upload**: Platform Admins can upload enterprise operational guides, warranty manuals, and service policies in PDF, TXT, Markdown, or JSON formats via the "AI Knowledge Base" tab or Chatbot Document Upload tool.
- **RAG Vector Indexing**: Uploaded documents are automatically parsed into semantic chunks, embedded using Xenova all-MiniLM-L6-v2 (384 dimensions), and indexed in the local Qdrant Vector Database.
- **AI Citation Output**: Whenever a customer or partner asks questions, the ServiceHub AI Assistant semantically searches Qdrant and delivers exact grounded answers with source citations and confidence scores.`,
      },
    ];

    for (const doc of initialDocs) {
      const exists = await KnowledgeDocumentModel.findOne({ originalName: doc.filename, status: 'INDEXED' });
      // Keep a durable copy of seed documents in the uploads directory. Render's filesystem is
      // ephemeral, so files written by an earlier instance may be gone after a restart/redeploy.
      const seedStoragePath = path.join(this.uploadDir, `seed_${doc.filename}`);
      if (!fs.existsSync(seedStoragePath)) {
        await fs.promises.writeFile(seedStoragePath, Buffer.from(doc.content, 'utf8'));
      }
      if (!exists) {
        console.log(`[KnowledgeService] Ingesting missing seed document [${doc.filename}]...`);
        const buffer = Buffer.from(doc.content, 'utf8');
        await this.ingestDocument(buffer, doc.filename, 'text/markdown');
      } else if (!exists.filePath || !fs.existsSync(exists.filePath)) {
        exists.filePath = seedStoragePath;
        await exists.save();
      }
    }

    console.log('[KnowledgeService] Initial ServiceHub knowledge base verified.');
  }

  /**
   * Ensures the remote vector index is populated. If Qdrant is empty (e.g. a freshly created
   * cluster) while MongoDB already marks documents INDEXED, their embeddings are rebuilt.
   */
  public async ensureVectorIndexSeeded(): Promise<void> {
    try {
      const info: any = await qdrantService.getCollectionInfo();
      const pointsCount = Number(info?.points_count ?? info?.result?.points_count ?? 0);
      if (pointsCount > 0) {
        console.log(`[KnowledgeService] Qdrant vector index verified (${pointsCount} points).`);
        return;
      }

      const docs = await KnowledgeDocumentModel.find({ status: 'INDEXED' });
      if (docs.length === 0) return;

      console.log(
        `[KnowledgeService] Vector index is empty; rebuilding embeddings for ${docs.length} indexed document(s)...`
      );
      let restored = 0;
      for (const doc of docs) {
        try {
          if (!doc.filePath || !fs.existsSync(doc.filePath)) {
            console.warn(
              `[KnowledgeService] Source file missing for [${doc.originalName}]; skipping vector rebuild for it.`
            );
            continue;
          }
          await this.reindexDocument(doc.id);
          restored++;
        } catch (err: any) {
          console.warn(`[KnowledgeService] Could not rebuild vectors for [${doc.originalName}]: ${err?.message || err}`);
        }
      }
      console.log(`[KnowledgeService] Vector index rebuild complete (${restored}/${docs.length} documents indexed).`);
    } catch (err: any) {
      console.warn('[KnowledgeService] Vector index consistency check notice:', err?.message || err);
    }
  }
}

export const knowledgeService = KnowledgeService.getInstance();
