import { Inject, Injectable, UnprocessableEntityException } from '@nestjs/common';

import { AnalyticsService } from '../analytics/analytics.service';
import { CacheService } from '../cache/cache.service';
import { buildCompareCacheKey } from '../cache/compare-cache.utils';
import type { PlatformProvider } from '../platforms/platform-provider.interface';
import { PLATFORM_PROVIDER } from '../platforms/platform-provider.token';
import { CompareRequestDto } from './dto/compare-request.dto';
import { CompareResponseDto } from './dto/compare-response.dto';

@Injectable()
export class CompareService {
  constructor(
    @Inject(PLATFORM_PROVIDER) private readonly platformProvider: PlatformProvider,
    private readonly analyticsService: AnalyticsService,
    private readonly cacheService: CacheService,
  ) {}

  async compare(request: CompareRequestDto): Promise<CompareResponseDto> {
    this.validatePincode(request.pincode);

    const cacheKey = buildCompareCacheKey(request.pincode, request.items);
    const cached = await this.cacheService.getCompare(cacheKey);

    if (cached) {
      const cacheAgeSeconds = Math.floor((Date.now() - cached.cachedAt) / 1000);
      const response: CompareResponseDto = {
        ...cached.response,
        meta: {
          ...cached.response.meta,
          cacheHit: true,
          cacheAgeSeconds,
        },
      };

      await this.recordAnalytics(request, response);
      return response;
    }

    const comparison = await this.platformProvider.getComparisonData(
      request.pincode,
      request.items,
    );

    const response: CompareResponseDto = {
      winner: comparison.winner,
      savings: comparison.savings,
      cartTotal: comparison.cartTotal,
      fastestPlatform: comparison.fastestPlatform,
      platforms: comparison.platforms,
      items: comparison.items,
      meta: {
        pincode: request.pincode,
        itemCount: request.items.length,
        pricesVerifiedAt: new Date().toISOString(),
        isMockData: comparison.isMockData,
        dataSource: comparison.dataSource,
        liveProviderFailed: comparison.liveProviderFailed ?? false,
        fallbackReason: comparison.fallbackReason ?? null,
        cacheHit: false,
      },
    };

    await this.cacheService.setCompare(cacheKey, {
      response,
      cachedAt: Date.now(),
    });

    await this.recordAnalytics(request, response);
    return response;
  }

  private async recordAnalytics(
    request: CompareRequestDto,
    response: CompareResponseDto,
  ): Promise<void> {
    await this.analyticsService.recordSearch({
      pincode: request.pincode,
      items: request.items,
      winner: response.winner,
      cartTotal: response.cartTotal,
      savings: response.savings,
      fastestPlatform: response.fastestPlatform,
    });
  }

  private validatePincode(pincode: string): void {
    if (!/^500\d{3}$/.test(pincode.trim())) {
      throw new UnprocessableEntityException(
        'Only Hyderabad pincodes starting with 500 are supported',
      );
    }
  }
}
