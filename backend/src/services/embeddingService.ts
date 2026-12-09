import { env } from '../config/env.js';

export class EmbeddingService {
  private static instance: EmbeddingService | null = null;
  private pipe: any = null;
  private isInitializing: boolean = false;
  private initPromise: Promise<void> | null = null;
  private isLoaded: boolean = false;

  private constructor() {}

  public static getInstance(): EmbeddingService {
    if (!EmbeddingService.instance) {
      EmbeddingService.instance = new EmbeddingService();
    }
    return EmbeddingService.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isLoaded && this.pipe) {
      return;
    }

    if (this.isInitializing && this.initPromise) {
      return this.initPromise;
    }

    this.isInitializing = true;
    this.initPromise = (async () => {
      try {
        console.log(`[EmbeddingService] Initializing embedding model [${env.EMBEDDING_MODEL}]...`);
        const startTime = Date.now();
        const { pipeline } = await import('@xenova/transformers');
        
        this.pipe = await pipeline('feature-extraction', env.EMBEDDING_MODEL, {
          quantized: true,
        });

        // Warm up pipeline with dummy text
        await this.pipe('ServiceHub initialization warmup query', {
          pooling: 'mean',
          normalize: true,
        });

        this.isLoaded = true;
        console.log(`[EmbeddingService] Embedding pipeline initialized successfully in ${Date.now() - startTime}ms (dim: ${env.EMBEDDING_DIMENSIONS})`);
      } catch (error) {
        console.error('[EmbeddingService] Failed to initialize embedding pipeline:', error);
        this.isLoaded = false;
        throw error;
      } finally {
        this.isInitializing = false;
      }
    })();

    return this.initPromise;
  }

  public async embedText(text: string): Promise<number[]> {
    if (!this.isLoaded || !this.pipe) {
      await this.initialize();
    }

    const cleanText = (text || '').trim();
    if (!cleanText) {
      return new Array(env.EMBEDDING_DIMENSIONS).fill(0);
    }

    const output = await this.pipe(cleanText, {
      pooling: 'mean',
      normalize: true,
    });

    return Array.from(output.data);
  }

  public async embedBatch(texts: string[], batchSize = 16): Promise<number[][]> {
    if (!this.isLoaded || !this.pipe) {
      await this.initialize();
    }

    if (!texts || texts.length === 0) {
      return [];
    }

    const results: number[][] = [];

    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize).map((t) => (t || '').trim());
      
      const batchPromises = batch.map(async (text) => {
        if (!text) return new Array(env.EMBEDDING_DIMENSIONS).fill(0);
        const output = await this.pipe(text, {
          pooling: 'mean',
          normalize: true,
        });
        return Array.from(output.data) as number[];
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
    }

    return results;
  }

  public isReady(): boolean {
    return this.isLoaded && this.pipe !== null;
  }
}

export const embeddingService = EmbeddingService.getInstance();
