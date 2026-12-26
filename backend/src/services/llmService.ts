import { env } from '../config/env.js';

export interface ILLMGenerateOptions {
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

type LLMProvider = 'gemini' | 'ollama';

/**
 * LLM Service with dual hosted provider support:
 *  - Google Gemini via its OpenAI-compatible endpoint (preferred when GEMINI_API_KEY is set)
 *  - Ollama (local daemon or Ollama Cloud) via /api/generate, with optional Bearer API key
 * Falls back cleanly (throws) so ragService can use verified extractive grounding.
 */
export class LLMService {
  private baseUrl: string;
  private model: string;
  private provider: LLMProvider;
  private defaultTimeoutMs: number = 25000;

  constructor() {
    const preferred = env.LLM_PROVIDER || 'auto';
    const geminiConfigured = Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim());
    if (preferred === 'gemini' && geminiConfigured) {
      this.provider = 'gemini';
    } else if (preferred === 'ollama') {
      this.provider = 'ollama';
    } else {
      this.provider = geminiConfigured ? 'gemini' : 'ollama';
    }

    if (this.provider === 'gemini') {
      this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta';
      this.model = env.GEMINI_MODEL || 'gemini-2.5-flash';
    } else {
      this.baseUrl = (env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/+$/, '');
      this.model = env.OLLAMA_MODEL || 'qwen3:4b';
    }
  }

  private ollamaHeaders(): Record<string, string> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (env.OLLAMA_API_KEY && env.OLLAMA_API_KEY.trim()) {
      headers.Authorization = `Bearer ${env.OLLAMA_API_KEY.trim()}`;
    }
    return headers;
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
      if (this.provider === 'gemini') {
        return await this.generateGemini(systemPrompt, userPrompt, options, controller.signal);
      }
      return await this.generateOllama(systemPrompt, userPrompt, options, controller.signal);
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.warn(`[LLMService] Request to ${this.provider} timed out after ${timeoutMs}ms.`);
      } else {
        console.warn(
          `[LLMService] ${this.provider} call failed (${error.message || 'connection failed'}). Falling back to verified context extraction.`
        );
      }
      // Re-throw so caller (ragService) can invoke verified extractive fallback
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private async generateGemini(
    systemPrompt: string,
    userPrompt: string,
    options: ILLMGenerateOptions | undefined,
    signal: AbortSignal
  ): Promise<string> {
    const response = await fetch(`${this.baseUrl}/openai/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.GEMINI_API_KEY.trim()}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: options?.temperature ?? 0.2,
        max_tokens: options?.maxTokens ?? 1024,
      }),
      signal,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`Gemini returned HTTP ${response.status}: ${detail.slice(0, 200)}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (typeof content === 'string') return content.trim();
    if (Array.isArray(content)) {
      return content.map((part) => part.text || '').join('').trim();
    }
    return '';
  }

  private async generateOllama(
    systemPrompt: string,
    userPrompt: string,
    options: ILLMGenerateOptions | undefined,
    signal: AbortSignal
  ): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST',
      headers: this.ollamaHeaders(),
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
      signal,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`Ollama returned HTTP ${response.status}: ${detail.slice(0, 200)}`);
    }

    const data = (await response.json()) as { response?: string };
    return (data.response || '').trim();
  }

  public async isHealthy(): Promise<boolean> {
    if (this.provider === 'gemini') {
      if (!env.GEMINI_API_KEY || !env.GEMINI_API_KEY.trim()) return false;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(`${this.baseUrl}/models`, {
          headers: { 'x-goog-api-key': env.GEMINI_API_KEY.trim() },
          signal: controller.signal,
        });
        return response.ok;
      } catch {
        return false;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        headers: this.ollamaHeaders(),
        signal: controller.signal,
      });
      return response.ok;
    } catch {
      return false;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  public getModelName(): string {
    return this.model;
  }

  public getProvider(): LLMProvider {
    return this.provider;
  }

  public getEndpoint(): string {
    return this.provider === 'gemini' ? 'https://generativelanguage.googleapis.com' : this.baseUrl;
  }
}

export const llmService = new LLMService();
