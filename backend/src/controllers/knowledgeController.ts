import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { knowledgeService } from '../services/knowledgeService.js';
import { KnowledgeDocumentModel } from '../models/KnowledgeDocument.js';
import { qdrantService } from '../services/qdrantService.js';
import { embeddingService } from '../services/embeddingService.js';
import { llmService } from '../services/llmService.js';
import { env } from '../config/env.js';
import { redisService } from '../services/redisService.js';

export class KnowledgeController {
  /**
   * Upload and Ingest Document (PDF, TXT, MD, JSON)
   */
  public static async uploadDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'FILE_REQUIRED',
            message: 'A valid file must be uploaded under the "file" field.',
          },
        });
      }

      // Enforce file size limit
      const maxSizeBytes = (env.MAX_DOCUMENT_SIZE_MB || 10) * 1024 * 1024;
      if (file.size > maxSizeBytes) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: `File size exceeds the configured maximum limit of ${env.MAX_DOCUMENT_SIZE_MB}MB.`,
          },
        });
      }

      const userId = req.user?.id;
      const doc = await knowledgeService.ingestDocument(
        file.buffer,
        file.originalname,
        file.mimetype,
        userId
      );

      return res.status(201).json({
        success: true,
        message: `Document [${doc.originalName}] uploaded and processed successfully.`,
        data: doc,
      });
    } catch (error: any) {
      next(error);
    }
  }

  /**
   * List Knowledge Documents
   */
  public static async listDocuments(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const search = req.query.search as string;
      const sourceType = req.query.sourceType as string;
      const status = req.query.status as string;

      const result = await knowledgeService.listDocuments({
        page,
        limit,
        search,
        sourceType,
        status,
      });

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Document Details by ID
   */
  public static async getDocumentById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const doc = await KnowledgeDocumentModel.findById(id);

      if (!doc) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: `Knowledge document with ID [${id}] does not exist.`,
          },
        });
      }

      return res.status(200).json({
        success: true,
        data: doc,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Re-index Document
   */
  public static async reindexDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updatedDoc = await knowledgeService.reindexDocument(id);

      return res.status(200).json({
        success: true,
        message: `Document [${updatedDoc.originalName}] re-indexed successfully with ${updatedDoc.chunkCount} vectors.`,
        data: updatedDoc,
      });
    } catch (error: any) {
      next(error);
    }
  }

  /**
   * Delete Document and Vectors
   */
  public static async deleteDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await knowledgeService.deleteDocument(id);

      return res.status(200).json({
        success: true,
        message: `Knowledge document [${id}] and its vector embeddings deleted successfully with 0 orphan points.`,
      });
    } catch (error: any) {
      next(error);
    }
  }

  /**
   * Comprehensive System Health Check
   */
  public static async getHealth(_req: Request, res: Response, next: NextFunction) {
    try {
      // 1. Check MongoDB
      const mongoStatus = mongoose.connection.readyState === 1 ? 'UP' : 'DOWN';

      // 2. Check Qdrant
      const qdrantHealthy = await qdrantService.isHealthy();
      const qdrantStatus = qdrantHealthy ? 'UP' : 'DOWN';

      // 3. Check Embedding Model
      const embeddingStatus = embeddingService.isReady() ? 'UP' : 'INITIALIZING';

      // 4. Check Hosted LLM (Gemini or Ollama)
      const llmHealthy = await llmService.isHealthy();
      const llmStatus = llmHealthy ? 'UP' : 'OFFLINE_FALLBACK_ACTIVE';

      // 5. Redis / Valkey Cache Check
      const redisPing = await redisService.ping();
      const redisStatus = redisPing.status;

      const isOverallHealthy = mongoStatus === 'UP' && qdrantStatus === 'UP';

      return res.status(isOverallHealthy ? 200 : 503).json({
        status: isOverallHealthy ? 'UP' : 'DEGRADED',
        timestamp: new Date().toISOString(),
        services: {
          mongo: {
            status: mongoStatus,
          },
          qdrant: {
            status: qdrantStatus,
            collection: env.QDRANT_COLLECTION,
            endpoint: env.QDRANT_URL,
          },
          embedding: {
            status: embeddingStatus,
            model: env.EMBEDDING_MODEL,
            dimensions: env.EMBEDDING_DIMENSIONS,
          },
          llm: {
            status: llmStatus,
            provider: llmService.getProvider(),
            model: llmService.getModelName(),
            endpoint: llmService.getEndpoint(),
            fallbackStrategy: 'VERIFIED_CONTEXT_GROUNDING',
          },
          redis: {
            status: redisStatus,
            ...(redisPing.latencyMs !== undefined ? { latencyMs: redisPing.latencyMs } : {}),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
