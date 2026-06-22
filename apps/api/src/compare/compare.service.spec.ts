import { UnprocessableEntityException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { AnalyticsService } from '../analytics/analytics.service';
import { CacheService } from '../cache/cache.service';
import { PLATFORM_PROVIDER } from '../platforms/platform-provider.token';
import { CompareService } from './compare.service';

describe('CompareService', () => {
  let service: CompareService;

  const platformProviderMock = {
    getComparisonData: jest.fn(),
  };

  const analyticsServiceMock = {
    recordSearch: jest.fn(),
  };

  const cacheServiceMock = {
    getCompare: jest.fn(),
    setCompare: jest.fn(),
  };

  const cachedComparison = {
    winner: 'Zepto' as const,
    savings: 8,
    cartTotal: 210,
    fastestPlatform: 'Blinkit' as const,
    platforms: [],
    items: [],
    meta: {
      pincode: '500081',
      itemCount: 3,
      pricesVerifiedAt: '2026-01-01T00:00:00.000Z',
      isMockData: true,
      liveProviderFailed: false,
      fallbackReason: null,
      cacheHit: false,
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompareService,
        {
          provide: PLATFORM_PROVIDER,
          useValue: platformProviderMock,
        },
        {
          provide: AnalyticsService,
          useValue: analyticsServiceMock,
        },
        {
          provide: CacheService,
          useValue: cacheServiceMock,
        },
      ],
    }).compile();

    service = module.get(CompareService);
    jest.clearAllMocks();
    cacheServiceMock.getCompare.mockResolvedValue(null);
    cacheServiceMock.setCompare.mockResolvedValue(undefined);
  });

  it('delegates comparison to the platform provider and records analytics', async () => {
    platformProviderMock.getComparisonData.mockResolvedValue({
      winner: 'Zepto',
      savings: 8,
      cartTotal: 210,
      fastestPlatform: 'Blinkit',
      platforms: [],
      items: [],
      isMockData: true,
    });

    const response = await service.compare({
      pincode: '500081',
      items: ['milk', 'bread', 'eggs'],
    });

    expect(cacheServiceMock.getCompare).toHaveBeenCalledWith('compare:500081:bread_eggs_milk');
    expect(platformProviderMock.getComparisonData).toHaveBeenCalledWith('500081', [
      'milk',
      'bread',
      'eggs',
    ]);
    expect(cacheServiceMock.setCompare).toHaveBeenCalledWith(
      'compare:500081:bread_eggs_milk',
      expect.objectContaining({
        response: expect.objectContaining({
          winner: 'Zepto',
          meta: expect.objectContaining({ cacheHit: false }),
        }),
      }),
    );
    expect(analyticsServiceMock.recordSearch).toHaveBeenCalledWith({
      pincode: '500081',
      items: ['milk', 'bread', 'eggs'],
      winner: 'Zepto',
      cartTotal: 210,
      savings: 8,
      fastestPlatform: 'Blinkit',
    });
    expect(response.meta).toMatchObject({
      pincode: '500081',
      itemCount: 3,
      isMockData: true,
      liveProviderFailed: false,
      fallbackReason: null,
      cacheHit: false,
    });
    expect(response.winner).toBe('Zepto');
  });

  it('returns cached response without calling the provider on cache hit', async () => {
    const cachedAt = Date.now() - 45_000;
    cacheServiceMock.getCompare.mockResolvedValue({
      response: cachedComparison,
      cachedAt,
    });

    const response = await service.compare({
      pincode: '500081',
      items: ['eggs', 'bread', 'milk'],
    });

    expect(platformProviderMock.getComparisonData).not.toHaveBeenCalled();
    expect(cacheServiceMock.setCompare).not.toHaveBeenCalled();
    expect(response.meta.cacheHit).toBe(true);
    expect(response.meta.cacheAgeSeconds).toBeGreaterThanOrEqual(45);
    expect(analyticsServiceMock.recordSearch).toHaveBeenCalled();
  });

  it('rejects invalid pincodes before calling the provider', async () => {
    await expect(
      service.compare({
        pincode: '560001',
        items: ['milk'],
      }),
    ).rejects.toThrow(UnprocessableEntityException);

    expect(cacheServiceMock.getCompare).not.toHaveBeenCalled();
    expect(platformProviderMock.getComparisonData).not.toHaveBeenCalled();
  });
});
