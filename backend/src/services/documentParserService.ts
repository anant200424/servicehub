import crypto from 'crypto';
import { env } from '../config/env.js';

export interface IParsedDocumentPage {
  pageNumber: number;
  text: string;
}

export interface IParsedDocumentResult {
  sourceType: 'PDF' | 'TXT' | 'MD' | 'JSON';
  checksum: string;
  size: number;
  pages: IParsedDocumentPage[];
  fullText: string;
  metadata?: Record<string, any>;
}

export class DocumentParserService {
  private maxSizeBytes: number;

  constructor() {
    this.maxSizeBytes = (env.MAX_DOCUMENT_SIZE_MB || 10) * 1024 * 1024;
  }

  public async parseBuffer(
    buffer: Buffer,
    filename: string,
    mimeType: string
  ): Promise<IParsedDocumentResult> {
    if (!buffer || buffer.length === 0) {
      throw new Error('The uploaded file is empty.');
    }

    if (buffer.length > this.maxSizeBytes) {
      throw new Error(
        `File size exceeds maximum allowed limit of ${env.MAX_DOCUMENT_SIZE_MB || 10}MB.`
      );
    }

    const checksum = crypto.createHash('sha256').update(buffer).digest('hex');
    const ext = (filename.split('.').pop() || '').toLowerCase();

    // Verify magic bytes & extension
    if (ext === 'pdf' || mimeType === 'application/pdf') {
      return this.parsePdf(buffer, checksum);
    } else if (ext === 'txt' || mimeType.startsWith('text/plain')) {
      return this.parsePlainText(buffer, checksum, 'TXT');
    } else if (ext === 'md' || mimeType.includes('markdown')) {
      return this.parsePlainText(buffer, checksum, 'MD');
    } else if (ext === 'json' || mimeType === 'application/json') {
      return this.parseJson(buffer, checksum);
    } else {
      throw new Error(
        `Unsupported document format [${ext}]. ServiceHub supports PDF, TXT, MD, and JSON documents.`
      );
    }
  }

  private async parsePdf(buffer: Buffer, checksum: string): Promise<IParsedDocumentResult> {
    // Validate PDF magic number (%PDF-)
    if (buffer.length < 5 || buffer.toString('utf8', 0, 5) !== '%PDF-') {
      throw new Error('File does not have a valid PDF header format.');
    }

    try {
      const pdfModule: any = await import('pdf-parse');
      const pdfParse = pdfModule.default || pdfModule;

      
      const pages: IParsedDocumentPage[] = [];

      // Custom pager to preserve page boundaries
      const data = await pdfParse(buffer, {
        pagerender: (pageData: any) => {
          return pageData.getTextContent().then((textContent: any) => {
            let lastY: number | null = null;
            let text = '';
            for (const item of textContent.items) {
              if (lastY === item.transform[5] || !lastY) {
                text += item.str;
              } else {
                text += '\n' + item.str;
              }
              lastY = item.transform[5];
            }
            pages.push({
              pageNumber: pageData.pageIndex + 1,
              text: this.normalizeExtractedText(text),
            });
            return text;
          });
        },
      });

      const normalizedFullText = this.normalizeExtractedText(data.text || '');

      if (!normalizedFullText || normalizedFullText.length < 20) {
        throw new Error(
          'Could not extract readable text from PDF. The document may be scanned, image-only, or encrypted.'
        );
      }

      // If custom pager didn't capture pages, fallback to whole document as page 1
      const finalPages =
        pages.length > 0
          ? pages.filter((p) => p.text.trim().length > 0)
          : [{ pageNumber: 1, text: normalizedFullText }];

      return {
        sourceType: 'PDF',
        checksum,
        size: buffer.length,
        pages: finalPages,
        fullText: normalizedFullText,
        metadata: {
          numpages: data.numpages,
          info: data.info,
        },
      };
    } catch (err: any) {
      throw new Error(`PDF extraction failed: ${err.message || 'Corrupt or unreadable PDF'}`);
    }
  }

  private parsePlainText(
    buffer: Buffer,
    checksum: string,
    sourceType: 'TXT' | 'MD'
  ): IParsedDocumentResult {
    const raw = buffer.toString('utf8');
    const normalized = this.normalizeExtractedText(raw);

    if (!normalized || normalized.length < 10) {
      throw new Error('Text document contains insufficient or empty readable text.');
    }

    return {
      sourceType,
      checksum,
      size: buffer.length,
      pages: [{ pageNumber: 1, text: normalized }],
      fullText: normalized,
    };
  }

  private parseJson(buffer: Buffer, checksum: string): IParsedDocumentResult {
    try {
      const raw = buffer.toString('utf8');
      const parsed = JSON.parse(raw);
      
      // Convert structured JSON to readable text for chunking & embedding
      let textRepresentation = '';
      if (Array.isArray(parsed)) {
        textRepresentation = parsed
          .map((item, idx) => {
            if (typeof item === 'object' && item !== null) {
              return `Item ${idx + 1}:\n${Object.entries(item)
                .map(([k, v]) => `  ${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
                .join('\n')}`;
            }
            return String(item);
          })
          .join('\n\n');
      } else if (typeof parsed === 'object' && parsed !== null) {
        textRepresentation = Object.entries(parsed)
          .map(([k, v]) => `${k}:\n${typeof v === 'object' ? JSON.stringify(v, null, 2) : v}`)
          .join('\n\n');
      } else {
        textRepresentation = String(parsed);
      }

      const normalized = this.normalizeExtractedText(textRepresentation);
      return {
        sourceType: 'JSON',
        checksum,
        size: buffer.length,
        pages: [{ pageNumber: 1, text: normalized }],
        fullText: normalized,
      };
    } catch (err: any) {
      throw new Error(`Invalid JSON syntax in uploaded file: ${err.message}`);
    }
  }

  private normalizeExtractedText(text: string): string {
    return (text || '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/[^\S\n]+/g, ' ') // Collapse multiple horizontal spaces but preserve newlines
      .replace(/\n{3,}/g, '\n\n') // Max 2 consecutive newlines
      .trim();
  }
}

export const documentParserService = new DocumentParserService();
