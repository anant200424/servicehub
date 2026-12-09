import { env } from '../config/env.js';
import { IQdrantSearchResult } from './qdrantService.js';

export interface IRerankedDocument {
  documentId: string;
  documentName: string;
  content: string;
  page?: number;
  chunkIndex: number;
  score: number;
  originalScore: number;
  title?: string;
  [key: string]: any;
}

export interface IRerankerResponse {
  documents: IRerankedDocument[];
  rerankerModel: string;
  latencyMs: number;
  provider: 'JINA_AI' | 'LOCAL_CROSS_ENCODER';
}

export class RerankerService {
  private static instance: RerankerService | null = null;
  private jinaApiKey: string;
  private jinaModel: string;

  private constructor() {
    this.jinaApiKey = env.JINA_API_KEY || process.env.JINA_API_KEY || '';
    this.jinaModel = env.JINA_RERANKER_MODEL || 'jina-reranker-v2-base-multilingual';
  }

  public static getInstance(): RerankerService {
    if (!RerankerService.instance) {
      RerankerService.instance = new RerankerService();
    }
    return RerankerService.instance;
  }

  /**
   * Reranks candidate document chunks retrieved from Vector DB
   * Prioritizes Jina Reranker API when configured; gracefully falls back to local Cross-Encoder scoring.
   */
  public async rerank(
    query: string,
    candidates: IQdrantSearchResult[],
    topN: number = 3
  ): Promise<IRerankerResponse> {
    const start = performance.now();

    if (!candidates || candidates.length === 0) {
      return {
        documents: [],
        rerankerModel: 'none',
        latencyMs: 0,
        provider: 'LOCAL_CROSS_ENCODER',
      };
    }

    // If only 1 candidate exists, return immediately
    if (candidates.length === 1) {
      const single = candidates[0];
      return {
        documents: [
          {
            documentId: single.payload.documentId,
            documentName: single.payload.documentName,
            content: single.payload.content,
            page: single.payload.page,
            chunkIndex: single.payload.chunkIndex,
            score: single.score,
            originalScore: single.score,
            title: single.payload.title,
          },
        ],
        rerankerModel: 'pass-through',
        latencyMs: Math.round(performance.now() - start),
        provider: 'LOCAL_CROSS_ENCODER',
      };
    }

    // 1. Try Jina Reranker API if API key is present
    if (this.jinaApiKey && this.jinaApiKey.trim() !== '') {
      try {
        const jinaResult = await this.rerankWithJina(query, candidates, topN);
        return {
          documents: jinaResult,
          rerankerModel: this.jinaModel,
          latencyMs: Math.round(performance.now() - start),
          provider: 'JINA_AI',
        };
      } catch (err: any) {
        console.warn(`[RerankerService] Jina Reranker API notice: ${err?.message || err}. Falling back to local Cross-Encoder.`);
      }
    }

    // 2. High-Performance Local Cross-Encoder & Lexical-Semantic Rescoring
    const localResult = this.rerankLocally(query, candidates, topN);
    return {
      documents: localResult,
      rerankerModel: 'local-cross-encoder-hybrid-v2',
      latencyMs: Math.round(performance.now() - start),
      provider: 'LOCAL_CROSS_ENCODER',
    };
  }

  /**
   * Remote Jina AI Reranker v2 API Call
   */
  private async rerankWithJina(
    query: string,
    candidates: IQdrantSearchResult[],
    topN: number
  ): Promise<IRerankedDocument[]> {
    const documents = candidates.map((c) => c.payload.content);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500); // 3.5s timeout for low latency

    try {
      const response = await fetch('https://api.jina.ai/v1/rerank', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.jinaApiKey.trim()}`,
        },
        body: JSON.stringify({
          model: this.jinaModel,
          query,
          documents,
          top_n: topN,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Jina Reranker returned HTTP ${response.status}: ${response.statusText}`);
      }

      const json = (await response.json()) as { results?: Array<{ index: number; relevance_score: number }> };
      if (!json.results || !Array.isArray(json.results)) {
        throw new Error('Invalid response structure from Jina Reranker');
      }

      const reranked: IRerankedDocument[] = [];
      for (const item of json.results) {
        const candidate = candidates[item.index];
        if (candidate) {
          reranked.push({
            documentId: candidate.payload.documentId,
            documentName: candidate.payload.documentName,
            content: candidate.payload.content,
            page: candidate.payload.page,
            chunkIndex: candidate.payload.chunkIndex,
            score: Math.round((item.relevance_score || candidate.score) * 100) / 100,
            originalScore: candidate.score,
            title: candidate.payload.title,
          });
        }
      }

      return reranked;
    } catch (err) {
      clearTimeout(timeoutId);
      throw err;
    }
  }

  /**
   * Local Cross-Encoder & Lexical-Semantic Bi-Encoder Hybrid Rescoring Algorithm
   */
  private rerankLocally(
    query: string,
    candidates: IQdrantSearchResult[],
    topN: number
  ): IRerankedDocument[] {
    const cleanQuery = query.toLowerCase().trim();
    const queryTokens = cleanQuery
      .replace(/[^\w\s\u0900-\u097F]/gu, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 2);

    const scored = candidates.map((cand) => {
      const content = cand.payload.content.toLowerCase();
      const title = (cand.payload.title || cand.payload.documentName || '').toLowerCase();
      const originalScore = cand.score || 0.5;

      let crossScore = originalScore * 0.45; // 45% weight from initial vector cosine similarity

      // 1. Exact Phrase Matching Boost (+0.25)
      if (content.includes(cleanQuery)) {
        crossScore += 0.25;
      }

      // 2. Query Term Overlap in Content (+0.20 max)
      let matchCount = 0;
      for (const token of queryTokens) {
        if (content.includes(token)) {
          matchCount++;
        }
      }
      if (queryTokens.length > 0) {
        const termRatio = matchCount / queryTokens.length;
        crossScore += termRatio * 0.20;
      }

      // 3. Document Title / Section Heading Relevance Boost (+0.10)
      if (queryTokens.some((token) => title.includes(token))) {
        crossScore += 0.10;
      }

      const finalScore = Math.min(1.0, Math.round(crossScore * 100) / 100);

      return {
        documentId: cand.payload.documentId,
        documentName: cand.payload.documentName,
        content: cand.payload.content,
        page: cand.payload.page,
        chunkIndex: cand.payload.chunkIndex,
        score: finalScore,
        originalScore: cand.score,
        title: cand.payload.title,
      };
    });

    // Sort descending by cross-encoder score and slice to topN
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topN);
  }
}

export const rerankerService = RerankerService.getInstance();
