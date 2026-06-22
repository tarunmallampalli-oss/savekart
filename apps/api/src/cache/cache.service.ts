import {
  Injectable,
  Logger,
  OnModuleDestroy,
} from '@nestjs/common';
import Redis from 'ioredis';

import type { CompareResponseDto } from '../compare/dto/compare-response.dto';
import {
  COMPARE_CACHE_PREFIX,
  COMPARE_CACHE_TTL_SECONDS,
} from './compare-cache.utils';

export interface CachedComparePayload {
  response: CompareResponseDto;
  cachedAt: number;
}

export interface CacheStats {
  cacheHits: number;
  cacheMisses: number;
  providerRequests: number;
  hitRate: number;
}

@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private client: Redis | null = null;
  private available = false;
  private warnedUnavailable = false;
  private loggedConnect = false;

  private providerRequests = 0;
  private providerCacheHits = 0;
  private providerCacheMisses = 0;

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.quit().catch(() => undefined);
      this.client = null;
      this.available = false;
      this.loggedConnect = false;
    }
  }

  isEnabled(): boolean {
    return this.available && this.client !== null;
  }

  async getCompare(cacheKey: string): Promise<CachedComparePayload | null> {
    this.providerRequests++;

    if (!(await this.ensureConnected())) {
      this.providerCacheMisses++;
      return null;
    }

    try {
      const raw = await this.client!.get(cacheKey);

      if (!raw) {
        this.providerCacheMisses++;
        this.logger.log(`[Cache] MISS ${cacheKey}`);
        return null;
      }

      this.providerCacheHits++;
      this.logger.log(`[Cache] HIT ${cacheKey}`);
      return JSON.parse(raw) as CachedComparePayload;
    } catch (error) {
      this.markUnavailable(error);
      this.providerCacheMisses++;
      return null;
    }
  }

  async setCompare(cacheKey: string, payload: CachedComparePayload): Promise<void> {
    if (!(await this.ensureConnected())) {
      return;
    }

    try {
      await this.client!.set(
        cacheKey,
        JSON.stringify(payload),
        'EX',
        COMPARE_CACHE_TTL_SECONDS,
      );
    } catch (error) {
      this.markUnavailable(error);
    }
  }

  getStats(): CacheStats {
    const cacheHits = this.providerCacheHits;
    const cacheMisses = this.providerCacheMisses;
    const total = cacheHits + cacheMisses;

    return {
      cacheHits,
      cacheMisses,
      providerRequests: this.providerRequests,
      hitRate: total === 0 ? 0 : Math.round((cacheHits / total) * 10000) / 100,
    };
  }

  async clearCompareCache(): Promise<number> {
    if (!(await this.ensureConnected())) {
      return 0;
    }

    let deleted = 0;
    let cursor = '0';

    do {
      const [nextCursor, keys] = await this.client!.scan(
        cursor,
        'MATCH',
        `${COMPARE_CACHE_PREFIX}*`,
        'COUNT',
        100,
      );

      cursor = nextCursor;

      if (keys.length > 0) {
        deleted += await this.client!.del(...keys);
      }
    } while (cursor !== '0');

    return deleted;
  }

  private async ensureConnected(): Promise<boolean> {
    const redisUrl = process.env.REDIS_URL;

    if (!redisUrl) {
      if (!this.warnedUnavailable) {
        this.logger.warn('REDIS_URL not set; compare cache disabled');
        this.warnedUnavailable = true;
      }
      return false;
    }

    if (this.client && this.available) {
      return true;
    }

    if (!this.client) {
      this.client = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 1000)),
      });

      this.client.on('error', (error) => {
        this.logger.warn(`Redis error: ${error.message}`);
        this.available = false;
      });
    }

    try {
      await this.client.ping();
      this.available = true;
      this.warnedUnavailable = false;

      if (!this.loggedConnect) {
        this.logger.log('Redis compare cache connected');
        this.loggedConnect = true;
      }

      return true;
    } catch (error) {
      this.markUnavailable(error);
      return false;
    }
  }

  private markUnavailable(error: unknown): void {
    this.available = false;

    if (this.warnedUnavailable) {
      return;
    }

    const message = error instanceof Error ? error.message : String(error);
    this.logger.warn(`Redis unavailable; compare cache disabled (${message})`);
    this.warnedUnavailable = true;
  }
}
