import { env } from '../config/env.js';

export interface IDocumentChunk {
  chunkIndex: number;
  content: string;
  page?: number;
  title?: string;
  tokenEstimate?: number;
}

export class ChunkingService {
  private chunkSize: number;
  private chunkOverlap: number;

  constructor(chunkSize?: number, chunkOverlap?: number) {
    this.chunkSize = chunkSize || env.RAG_CHUNK_SIZE || 1000;
    this.chunkOverlap = chunkOverlap || env.RAG_CHUNK_OVERLAP || 150;
  }

  /**
   * Deterministically splits raw text into overlapping semantic chunks
   * prioritizing headings, paragraphs, and sentence boundaries.
   */
  public chunkText(rawText: string, pageNumber?: number, documentTitle?: string): IDocumentChunk[] {
    const text = (rawText || '').trim();
    if (!text || text.length < 30) {
      return [];
    }

    // Split text into primary sections based on headings and double newlines
    const paragraphs = text
      .split(/\n{2,}|\r\n\r\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    const chunks: IDocumentChunk[] = [];
    let currentChunk = '';
    let currentTitle = documentTitle || '';
    let chunkIndex = 0;

    for (const paragraph of paragraphs) {
      // Check if paragraph is a heading (Markdown # or UPPERCASE line)
      if (/^#{1,4}\s+[^\n]+/.test(paragraph) || (/^[A-Z0-9\s-]{4,60}:?$/.test(paragraph) && paragraph.length < 60)) {
        currentTitle = paragraph.replace(/^#+\s*/, '').trim();
      }

      // If adding this paragraph fits comfortably in the chunk
      if (currentChunk.length + paragraph.length + 2 <= this.chunkSize) {
        currentChunk = currentChunk ? `${currentChunk}\n\n${paragraph}` : paragraph;
      } else {
        // If currentChunk is already substantial, save it
        if (currentChunk.length >= 60) {
          chunks.push({
            chunkIndex: chunkIndex++,
            content: currentChunk.trim(),
            page: pageNumber,
            title: currentTitle,
            tokenEstimate: Math.ceil(currentChunk.length / 4),
          });

          // Retain overlap from end of current chunk
          const overlapText = this.extractOverlap(currentChunk, this.chunkOverlap);
          currentChunk = overlapText ? `${overlapText}\n\n${paragraph}` : paragraph;
        } else {
          currentChunk = currentChunk ? `${currentChunk}\n\n${paragraph}` : paragraph;
        }

        // If a single paragraph is larger than chunkSize, break it by sentences
        if (currentChunk.length > this.chunkSize) {
          const subChunks = this.splitLargeBlockBySentences(
            currentChunk,
            this.chunkSize,
            this.chunkOverlap
          );

          for (let i = 0; i < subChunks.length; i++) {
            if (i === subChunks.length - 1 && subChunks[i].length < this.chunkSize / 2) {
              // Keep trailing small part as base for next iteration
              currentChunk = subChunks[i];
            } else {
              chunks.push({
                chunkIndex: chunkIndex++,
                content: subChunks[i].trim(),
                page: pageNumber,
                title: currentTitle,
                tokenEstimate: Math.ceil(subChunks[i].length / 4),
              });
              currentChunk = '';
            }
          }
        }
      }
    }

    // Push final remaining chunk if not empty and not tiny
    if (currentChunk.trim().length >= 40) {
      chunks.push({
        chunkIndex: chunkIndex++,
        content: currentChunk.trim(),
        page: pageNumber,
        title: currentTitle,
        tokenEstimate: Math.ceil(currentChunk.length / 4),
      });
    }

    // Deduplicate any exact duplicate chunks
    const seen = new Set<string>();
    const deduplicatedChunks: IDocumentChunk[] = [];
    for (const ch of chunks) {
      const normalized = ch.content.toLowerCase().replace(/\s+/g, ' ').trim();
      if (!seen.has(normalized) && normalized.length >= 40) {
        seen.add(normalized);
        deduplicatedChunks.push({
          ...ch,
          chunkIndex: deduplicatedChunks.length,
        });
      }
    }

    return deduplicatedChunks;
  }

  private extractOverlap(text: string, overlapLength: number): string {
    if (!text || text.length <= overlapLength) return '';
    const slice = text.slice(-overlapLength);
    // Find first whitespace or sentence boundary in overlap to prevent broken words
    const spaceIndex = slice.indexOf(' ');
    if (spaceIndex !== -1 && spaceIndex < slice.length - 10) {
      return slice.slice(spaceIndex + 1);
    }
    return slice;
  }

  private splitLargeBlockBySentences(text: string, maxLen: number, overlap: number): string[] {
    const sentences = text
      .split(/(?<=[.?!])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const blocks: string[] = [];
    let current = '';

    for (const sentence of sentences) {
      if (current.length + sentence.length + 1 <= maxLen) {
        current = current ? `${current} ${sentence}` : sentence;
      } else {
        if (current) {
          blocks.push(current);
          const ov = this.extractOverlap(current, overlap);
          current = ov ? `${ov} ${sentence}` : sentence;
        } else {
          // Hard split for giant single sentence
          for (let k = 0; k < sentence.length; k += maxLen - overlap) {
            blocks.push(sentence.slice(k, k + maxLen));
          }
          current = '';
        }
      }
    }

    if (current.trim().length > 0) {
      blocks.push(current.trim());
    }

    return blocks;
  }
}

export const chunkingService = new ChunkingService();
