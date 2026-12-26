import fs from 'fs';
import path from 'path';
import { QdrantClient } from '@qdrant/js-client-rest';
import { env } from '../config/env.js';

export interface IQdrantPointPayload {
  documentId: string;
  documentName: string;
  content: string;
  page?: number;
  chunkIndex: number;
  sourceType: string;
  category?: string;
  title?: string;
  checksum?: string;
  [key: string]: any;
}

export interface IQdrantPoint {
  id: string;
  vector: number[];
  payload: IQdrantPointPayload;
}

export interface IQdrantSearchResult {
  id: string;
  score: number;
  payload: IQdrantPointPayload;
}

export class QdrantService {
  private static instance: QdrantService | null = null;
  private client: QdrantClient;
  private collectionName: string;
  private isInitialized: boolean = false;
  private lastInitAttempt: number = 0;
  private readonly INIT_COOLDOWN_MS: number = 60000;
  private localPoints: Map<string, IQdrantPoint> = new Map();
  private cacheFilePath: string;

  private constructor() {
    this.collectionName = env.QDRANT_COLLECTION || 'servicehub_knowledge';
    const candidates = [
      path.resolve(process.cwd(), 'data', 'knowledge_uploads', 'local_vector_cache.json'),
      path.resolve(process.cwd(), 'backend', 'data', 'knowledge_uploads', 'local_vector_cache.json'),
      path.resolve(__dirname, '../../data/knowledge_uploads', 'local_vector_cache.json'),
      path.resolve(__dirname, '../../../data/knowledge_uploads', 'local_vector_cache.json'),
    ];
    this.cacheFilePath = candidates.find((c) => fs.existsSync(c)) ||
      (fs.existsSync(path.resolve(process.cwd(), 'backend'))
        ? path.resolve(process.cwd(), 'backend', 'data', 'knowledge_uploads', 'local_vector_cache.json')
        : candidates[0]);
    
    const qdrantUrl = env.QDRANT_URL || 'http://localhost:6333';
    const clientOptions: Record<string, any> = {
      url: qdrantUrl,
      checkCompatibility: false,
    };

    // @qdrant/js-client-rest defaults to port 6333 when the URL omits a port, which breaks
    // hosted HTTPS endpoints (Render/cloud on 443). Derive the port from the URL explicitly.
    try {
      const parsedUrl = new URL(qdrantUrl);
      if (parsedUrl.port) {
        clientOptions.port = Number(parsedUrl.port);
      } else {
        clientOptions.port = parsedUrl.protocol === 'https:' ? 443 : 80;
      }
    } catch {
      // Invalid URL - let the client raise its configuration error
    }

    if (env.QDRANT_API_KEY && env.QDRANT_API_KEY.trim() !== '') {
      clientOptions.apiKey = env.QDRANT_API_KEY.trim();
    }

    this.client = new QdrantClient(clientOptions);

    this.loadLocalCache();
  }

  private loadLocalCache(): void {
    try {
      const candidates = [
        this.cacheFilePath,
        path.resolve(process.cwd(), 'backend', 'data', 'knowledge_uploads', 'local_vector_cache.json'),
        path.resolve(process.cwd(), 'data', 'knowledge_uploads', 'local_vector_cache.json'),
        path.resolve(__dirname, '../../data/knowledge_uploads', 'local_vector_cache.json'),
      ];

      for (const filePath of candidates) {
        if (fs.existsSync(filePath)) {
          const raw = fs.readFileSync(filePath, 'utf-8');
          const points = JSON.parse(raw);
          if (Array.isArray(points) && points.length > 0) {
            for (const p of points) {
              this.localPoints.set(p.id, p);
            }
            this.cacheFilePath = filePath;
            console.log(`[QdrantService] Loaded ${this.localPoints.size} resilient vector points from local cache at ${filePath}.`);
            return;
          }
        }
      }
    } catch (err) {
      console.warn('[QdrantService] Local cache load notice:', err);
    }
  }

  private saveLocalCache(): void {
    try {
      const dir = path.dirname(this.cacheFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const points = Array.from(this.localPoints.values());
      fs.writeFileSync(this.cacheFilePath, JSON.stringify(points), 'utf-8');
    } catch (err) {
      console.warn('[QdrantService] Local cache save notice:', err);
    }
  }

  private computeCosineSimilarity(a: number[], b: number[]): number {
    let dot = 0;
    let normA = 0;
    let normB = 0;
    const len = Math.min(a.length, b.length);
    for (let i = 0; i < len; i++) {
      dot += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom === 0 ? 0 : dot / denom;
  }

  public static getInstance(): QdrantService {
    if (!QdrantService.instance) {
      QdrantService.instance = new QdrantService();
    }
    return QdrantService.instance;
  }

  public async initializeCollection(): Promise<void> {
    this.lastInitAttempt = Date.now();
    try {
      const existsResult = await this.client.collectionExists(this.collectionName);
      
      if (!existsResult.exists) {
        console.log(`[QdrantService] Collection '${this.collectionName}' does not exist. Creating new collection...`);
        await this.client.createCollection(this.collectionName, {
          vectors: {
            size: env.EMBEDDING_DIMENSIONS || 384,
            distance: 'Cosine',
          },
          optimizers_config: {
            default_segment_number: 2,
          },
          replication_factor: 1,
        });

        // Create payload indices for fast metadata filtering
        await this.createPayloadIndices();
        console.log(`[QdrantService] Collection '${this.collectionName}' created successfully.`);
      } else {
        // Verify vector dimensions and configuration
        const collectionInfo = await this.client.getCollection(this.collectionName);
        console.log(
          `[QdrantService] Connected to existing collection '${this.collectionName}' (status: ${collectionInfo.status}, points: ${collectionInfo.points_count || 0})`
        );
      }

      this.isInitialized = true;
    } catch (error: any) {
      this.isInitialized = false;
      console.warn(`[QdrantService] Notice: Vector DB offline at ${env.QDRANT_URL} (${error?.message || 'connection failed'}). Operating in Resilient Local Hybrid Mode.`);
    }
  }

  private async createPayloadIndices(): Promise<void> {
    try {
      const indexFields = ['documentId', 'sourceType', 'category', 'checksum'];
      for (const field of indexFields) {
        await this.client.createPayloadIndex(this.collectionName, {
          field_name: field,
          field_schema: 'keyword',
        });
      }
    } catch (err) {
      console.warn('[QdrantService] Payload indices notice:', err);
    }
  }

  public async upsertPoints(points: IQdrantPoint[]): Promise<void> {
    if (!points || points.length === 0) {
      return;
    }

    // Always store points in local memory cache & save to disk
    for (const p of points) {
      this.localPoints.set(p.id, p);
    }
    this.saveLocalCache();

    if (!this.isInitialized) {
      if (Date.now() - this.lastInitAttempt > this.INIT_COOLDOWN_MS) {
        await this.initializeCollection();
      }
      if (!this.isInitialized) {
        console.warn(`[QdrantService] Stored ${points.length} points in resilient local vector memory. (Remote Qdrant is offline).`);
        return;
      }
    }

    try {
      // Batch upsert in chunks of 50 points to prevent payload limits
      const batchSize = 50;
      for (let i = 0; i < points.length; i += batchSize) {
        const batch = points.slice(i, i + batchSize);
        await this.client.upsert(this.collectionName, {
          wait: true,
          points: batch.map((p) => ({
            id: p.id,
            vector: p.vector,
            payload: p.payload,
          })),
        });
      }
    } catch (err: any) {
      console.warn('[QdrantService] Upsert points notice:', err?.message || err);
    }
  }

  public async search(
    queryVector: number[],
    topK = env.RAG_TOP_K || 5,
    minScore = env.RAG_MIN_SCORE || 0.38,
    metadataFilter?: Record<string, any>
  ): Promise<IQdrantSearchResult[]> {
    if (!this.isInitialized) {
      if (Date.now() - this.lastInitAttempt > this.INIT_COOLDOWN_MS) {
        await this.initializeCollection();
      }
      if (!this.isInitialized) {
        return this.searchLocal(queryVector, topK, minScore, metadataFilter);
      }
    }

    try {
      const queryParams: any = {
        query: queryVector,
        limit: topK,
        with_payload: true,
        score_threshold: minScore,
      };

      if (metadataFilter && Object.keys(metadataFilter).length > 0) {
        const mustClauses: any[] = [];
        for (const [key, value] of Object.entries(metadataFilter)) {
          if (value !== undefined && value !== null && value !== '') {
            mustClauses.push({
              key,
              match: { value },
            });
          }
        }
        if (mustClauses.length > 0) {
          queryParams.filter = { must: mustClauses };
        }
      }

      const response = await this.client.query(this.collectionName, queryParams);
      const points = (response.points || []) as Array<{ id: string | number; score: number; payload?: unknown }>;

      const mapped = points.map((r) => ({
        id: String(r.id),
        score: r.score,
        payload: (r.payload as IQdrantPointPayload) || {
          documentId: '',
          documentName: 'Unknown',
          content: '',
          chunkIndex: 0,
          sourceType: 'UNKNOWN',
        },
      }));

      if (mapped.length > 0) return mapped;
      return this.searchLocal(queryVector, topK, minScore, metadataFilter);
    } catch (searchError: any) {
      console.warn('[QdrantService] Vector search notice, utilizing local vector memory:', searchError?.message || searchError);
      return this.searchLocal(queryVector, topK, minScore, metadataFilter);
    }
  }

  private searchLocal(
    queryVector: number[],
    topK = env.RAG_TOP_K || 5,
    minScore = env.RAG_MIN_SCORE || 0.38,
    metadataFilter?: Record<string, any>
  ): IQdrantSearchResult[] {
    const candidates = Array.from(this.localPoints.values());
    if (candidates.length === 0) return [];

    const scored: IQdrantSearchResult[] = [];
    for (const point of candidates) {
      if (metadataFilter) {
        let matches = true;
        for (const [k, v] of Object.entries(metadataFilter)) {
          if (point.payload[k] !== v) {
            matches = false;
            break;
          }
        }
        if (!matches) continue;
      }

      const score = this.computeCosineSimilarity(queryVector, point.vector);
      if (score >= minScore) {
        scored.push({
          id: point.id,
          score,
          payload: point.payload,
        });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }

  public async deletePointsByDocumentId(documentId: string): Promise<void> {
    // Clean from local memory & update disk cache
    let removedAny = false;
    for (const [id, p] of this.localPoints.entries()) {
      if (p.payload.documentId === documentId) {
        this.localPoints.delete(id);
        removedAny = true;
      }
    }
    if (removedAny) {
      this.saveLocalCache();
    }

    if (!this.isInitialized) {
      if (Date.now() - this.lastInitAttempt > this.INIT_COOLDOWN_MS) {
        await this.initializeCollection();
      }
      if (!this.isInitialized) return;
    }

    try {
      await this.client.delete(this.collectionName, {
        wait: true,
        filter: {
          must: [
            {
              key: 'documentId',
              match: { value: documentId },
            },
          ],
        },
      });
      console.log(`[QdrantService] Deleted all vector points for documentId [${documentId}]`);
    } catch (err: any) {
      console.warn('[QdrantService] Delete points notice:', err?.message || err);
    }
  }

  public async getCollectionInfo(): Promise<any> {
    if (!this.isInitialized) {
      if (Date.now() - this.lastInitAttempt > this.INIT_COOLDOWN_MS) {
        await this.initializeCollection();
      }
      if (!this.isInitialized) {
        return { status: 'resilient_local_mode', points_count: this.localPoints.size };
      }
    }
    try {
      return await this.client.getCollection(this.collectionName);
    } catch {
      return { status: 'resilient_local_mode', points_count: this.localPoints.size };
    }
  }

  public async isHealthy(): Promise<boolean> {
    try {
      const exists = await this.client.collectionExists(this.collectionName);
      return Boolean(exists.exists);
    } catch {
      return false;
    }
  }
}

export const qdrantService = QdrantService.getInstance();
