import { env } from '../config/env.js';

export interface ILLMGenerateOptions {
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export class LLMService {
  private baseUrl: string;
  private model: string;
  private defaultTimeoutMs: number = 20000;

  constructor() {
    this.baseUrl = env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = env.OLLAMA_MODEL || 'qwen3:4b';
  }

  public async generate(
    systemPrompt: string,
    userPrompt: string,
    options?: ILLMGenerateOptions
  ): Promise<string> {
    const timeoutMs = options?.timeoutMs || this.defaultTimeoutMs;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          system: systemPrompt,
          prompt: userPrompt,
          stream: false,
          options: {
            temperature: options?.temperature ?? 0.2,
            num_predict: options?.maxTokens ?? 512,
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Ollama returned HTTP ${response.status}: ${response.statusText}`);
      }

      const data = (await response.json()) as { response?: string };
      return (data.response || '').trim();

    } catch (error: any) {
      clearTimeout(timeoutId);

      if (error.name === 'AbortError') {
        console.warn(`[LLMService] Request to Ollama timed out after ${timeoutMs}ms.`);
      } else {
        console.warn(`[LLMService] Ollama call failed (${error.message || 'Connection refused'}). Falling back to verified context extraction.`);
      }

      // Re-throw so caller (ragService) can invoke verified extractive fallback
      throw error;
    }
  }

  public async isHealthy(): Promise<boolean> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      clearTimeout(timeoutId);
      return false;
    }
  }

  public getModelName(): string {
    return this.model;
  }
}

export const llmService = new LLMService();
