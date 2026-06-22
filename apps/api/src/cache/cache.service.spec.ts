import { COMPARE_CACHE_TTL_SECONDS } from './compare-cache.utils';
import { CacheService } from './cache.service';

type RedisMock = {
  connect: jest.Mock;
  quit: jest.Mock;
  ping: jest.Mock;
  get: jest.Mock;
  set: jest.Mock;
  scan: jest.Mock;
  del: jest.Mock;
  on: jest.Mock;
};

function createRedisMock(): RedisMock {
  return {
    connect: jest.fn().mockResolvedValue(undefined),
    quit: jest.fn().mockResolvedValue(undefined),
    ping: jest.fn().mockResolvedValue('PONG'),
    get: jest.fn(),
    set: jest.fn().mockResolvedValue('OK'),
    scan: jest.fn(),
    del: jest.fn(),
    on: jest.fn(),
  };
}

function enableMockRedis(service: CacheService, redisMock: RedisMock): void {
  process.env.REDIS_URL = 'redis://127.0.0.1:6379';
  (service as unknown as { client: RedisMock }).client = redisMock;
  (service as unknown as { available: boolean }).available = true;
}

describe('CacheService', () => {
  let service: CacheService;

  beforeEach(() => {
    service = new CacheService();
  });

  afterEach(async () => {
    await service.onModuleDestroy();
    delete process.env.REDIS_URL;
  });

  it('returns null on cache miss when Redis is unavailable', async () => {
    delete process.env.REDIS_URL;

    const result = await service.getCompare('compare:500081:milk');

    expect(result).toBeNull();
    expect(service.getStats()).toMatchObject({
      cacheHits: 0,
      cacheMisses: 1,
      providerRequests: 1,
      hitRate: 0,
    });
  });

  it('stores compare responses with a 5 minute TTL', async () => {
    const redisMock = createRedisMock();
    enableMockRedis(service, redisMock);

    const payload = {
      response: {
        winner: 'Zepto',
        savings: 1,
        cartTotal: 100,
        fastestPlatform: 'Zepto',
        platforms: [],
        items: [],
        meta: {
          pincode: '500081',
          itemCount: 1,
          pricesVerifiedAt: '2026-01-01T00:00:00.000Z',
          isMockData: true,
          cacheHit: false,
        },
      },
      cachedAt: Date.now(),
    };

    await service.setCompare('compare:500081:milk', payload);

    expect(redisMock.set).toHaveBeenCalledWith(
      'compare:500081:milk',
      JSON.stringify(payload),
      'EX',
      COMPARE_CACHE_TTL_SECONDS,
    );
  });

  it('returns cached payloads on cache hit', async () => {
    const redisMock = createRedisMock();
    enableMockRedis(service, redisMock);

    const payload = {
      response: {
        winner: 'Zepto',
        savings: 1,
        cartTotal: 100,
        fastestPlatform: 'Zepto',
        platforms: [],
        items: [],
        meta: {
          pincode: '500081',
          itemCount: 1,
          pricesVerifiedAt: '2026-01-01T00:00:00.000Z',
          isMockData: true,
          cacheHit: false,
        },
      },
      cachedAt: Date.now(),
    };

    redisMock.get.mockResolvedValue(JSON.stringify(payload));

    const result = await service.getCompare('compare:500081:milk');

    expect(result).toEqual(payload);
    expect(service.getStats()).toMatchObject({
      cacheHits: 1,
      cacheMisses: 0,
      providerRequests: 1,
      hitRate: 100,
    });
  });

  it('records cache misses when Redis has no value', async () => {
    const redisMock = createRedisMock();
    enableMockRedis(service, redisMock);
    redisMock.get.mockResolvedValue(null);

    const result = await service.getCompare('compare:500081:milk');

    expect(result).toBeNull();
    expect(service.getStats()).toMatchObject({
      cacheHits: 0,
      cacheMisses: 1,
      hitRate: 0,
    });
  });

  it('continues gracefully when Redis get fails', async () => {
    const redisMock = createRedisMock();
    enableMockRedis(service, redisMock);
    redisMock.get.mockRejectedValue(new Error('connection reset'));

    const result = await service.getCompare('compare:500081:milk');

    expect(result).toBeNull();
    expect(service.isEnabled()).toBe(false);
    expect(service.getStats().cacheMisses).toBe(1);
  });
});
