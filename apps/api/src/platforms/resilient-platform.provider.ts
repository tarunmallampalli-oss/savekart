import { Injectable, Logger } from '@nestjs/common';

import { GENERIC_PROVIDER_FALLBACK_REASON } from '../security/security.constants';
import { formatProviderError } from './provider-error.utils';
import type { ComparisonData, PlatformProvider } from './platform-provider.interface';
import { MockPlatformProvider } from './mock-platform.provider';

@Injectable()
export class ResilientPlatformProvider implements PlatformProvider {
  private readonly logger = new Logger(ResilientPlatformProvider.name);

  constructor(
    private readonly liveProvider: PlatformProvider,
    private readonly mockProvider: MockPlatformProvider,
  ) {}

  async getComparisonData(pincode: string, items: string[]): Promise<ComparisonData> {
    try {
      const comparison = await this.liveProvider.getComparisonData(pincode, items);

      return {
        ...comparison,
        dataSource: 'live',
        liveProviderFailed: false,
        fallbackReason: null,
      };
    } catch (error) {
      const detailedReason = formatProviderError(error);
      this.logger.warn(
        `Live provider failed for pincode=${pincode} items=${JSON.stringify(items)} reason=${detailedReason}`,
      );

      const mockComparison = await this.mockProvider.getComparisonData(pincode, items);

      return {
        ...mockComparison,
        dataSource: 'mock_fallback',
        liveProviderFailed: true,
        fallbackReason: GENERIC_PROVIDER_FALLBACK_REASON,
        isMockData: true,
      };
    }
  }
}

export function createResilientPlatformProvider(
  liveProvider: PlatformProvider,
  mockProvider: MockPlatformProvider,
): ResilientPlatformProvider {
  return new ResilientPlatformProvider(liveProvider, mockProvider);
}
