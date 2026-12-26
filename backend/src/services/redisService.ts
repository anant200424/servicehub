import Redis from 'ioredis';
import { env } from '../config/env.js';

type CacheStatus = 'UP' | 'DOWN' | 'NOT_CONFIGURED';

/**
 * Shared Redis / Valkey cache service (Render Key Value, Upstash, or any Redis-compatible URL).
 * Designed to fail open: if Redis is unreachable, every helper returns null/false and callers
 * transparently fall back to MongoDB so the API never breaks because of cache downtime.
 */
export class RedisService {
  private static instance: RedisService | null = null;
  private client: Redis | null = null;
  private connecting: Promise<boolean> | null = null;
  private lastErrorLog = 0;
  private readonly KEY_PREFIX = 'servicehub:';

  private constructor() {}

  public static getInstance(): RedisService {
    if (!RedisService.instance) {
      RedisService.instance = new RedisService();
    }
    return RedisService.instance;
  }

  public isConfigured(): boolean {
    return Boolean(env.REDIS_URL && env.REDIS_URL.trim());
  }

  private shouldLogError(): boolean {
    const now = Date.now();
    if (now - this.lastErrorLog > 30000) {
      this.lastErrorLog = now;
      return true;
    }
    return false;
  }

  public async connect(): Promise<boolean> {
    if (!this.isConfigured()) return false;
    if (this.client && this.client.status === 'ready') return true;
    if (this.connecting) return this.connecting;

    this.connecting = (async () => {
      try {
        const url = env.REDIS_URL.trim();
        const isTls = url.startsWith('rediss://');
        const client = new Redis(url, {
          lazyConnect: true,
          connectTimeout: 5000,
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false,
          enableReadyCheck: true,
          retryStrategy: (times) => (times > 5 ? null : Math.min(times * 500, 3000)),
          ...(isTls ? { tls: { rejectUnauthorized: false } } : {}),
        });
        client.on('error', (err) => {
          if (this.shouldLogError()) {
            console.warn(`[RedisService] Connection notice: ${err.message}`);
          }
        });
        client.on('end', () => {
          // Allow a fresh connection attempt on next use.
          if (this.client === client) {
            this.client = null;
          }
        });
        await client.connect();
        const pong = await client.ping();
        this.client = client;
        console.log(`[RedisService] Connected to Redis/Valkey cache (PING -> ${pong}).`);
        return pong === 'PONG';
      } catch (err: any) {
        if (this.shouldLogError()) {
          console.warn(`[RedisService] Unavailable (${err?.message || 'connection failed'}); running without cache.`);
        }
        this.client = null;
        return false;
      } finally {
        this.connecting = null;
      }
    })();

    return this.connecting;
  }

  private async ready(): Promise<Redis | null> {
    if (!this.isConfigured()) return null;
    if (!this.client || this.client.status !== 'ready') {
      const ok = await this.connect();
      if (!ok) return null;
    }
    return this.client && this.client.status === 'ready' ? this.client : null;
  }

  public async ping(): Promise<{ status: CacheStatus; latencyMs?: number }> {
    if (!this.isConfigured()) return { status: 'NOT_CONFIGURED' };
    const started = Date.now();
    try {
      const client = await this.ready();
      if (!client) return { status: 'DOWN' };
      const pong = await client.ping();
      return pong === 'PONG' ? { status: 'UP', latencyMs: Date.now() - started } : { status: 'DOWN' };
    } catch {
      return { status: 'DOWN' };
    }
  }

  public async get(key: string): Promise<string | null> {
    try {
      const client = await this.ready();
      if (!client) return null;
      return await client.get(`${this.KEY_PREFIX}${key}`);
    } catch {
      return null;
    }
  }

  public async set(key: string, value: string, ttlSeconds = 300): Promise<boolean> {
    try {
      const client = await this.ready();
      if (!client) return false;
      await client.set(`${this.KEY_PREFIX}${key}`, value, 'EX', Math.max(1, Math.floor(ttlSeconds)));
      return true;
    } catch {
      return false;
    }
  }

  public async setJson(key: string, value: unknown, ttlSeconds = 300): Promise<boolean> {
    try {
      return await this.set(key, JSON.stringify(value), ttlSeconds);
    } catch {
      return false;
    }
  }

  public async getJson<T = unknown>(key: string): Promise<T | null> {
    const raw = await this.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  public async del(...keys: string[]): Promise<number> {
    try {
      const client = await this.ready();
      if (!client || keys.length === 0) return 0;
      return await client.del(...keys.map((k) => `${this.KEY_PREFIX}${k}`));
    } catch {
      return 0;
    }
  }

  public async delByPrefix(prefix: string): Promise<number> {
    try {
      const client = await this.ready();
      if (!client) return 0;
      let cursor = '0';
      let deleted = 0;
      do {
        const [nextCursor, found] = await client.scan(
          cursor,
          'MATCH',
          `${this.KEY_PREFIX}${prefix}*`,
          'COUNT',
          100
        );
        cursor = nextCursor;
        if (found.length > 0) {
          deleted += await client.del(...found);
        }
      } while (cursor !== '0');
      return deleted;
    } catch {
      return 0;
    }
  }

  public async disconnect(): Promise<void> {
    try {
      if (this.client) {
        await this.client.quit();
      }
    } catch {
      try {
        this.client?.disconnect();
      } catch {
        // ignore
      }
    } finally {
      this.client = null;
    }
  }
}

export const redisService = RedisService.getInstance();
