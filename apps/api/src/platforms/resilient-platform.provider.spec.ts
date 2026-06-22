import { Logger } from '@nestjs/common';

import type { ComparisonData } from './platform-provider.interface';
import { ResilientPlatformProvider } from './resilient-platform.provider';

describe('ResilientPlatformProvider', () => {
  const liveComparison: ComparisonData = {
    winner: 'Zepto',
    savings: 8,
    cartTotal: 210,
    fastestPlatform: 'Blinkit',
    platforms: [],
    items: [],
    isMockData: false,
  };

  const mockComparison: ComparisonData = {
    winner: 'Zepto',
    savings: 5,
    cartTotal: 200,
    fastestPlatform: 'Blinkit',
    platforms: [],
    items: [],
    isMockData: true,
  };

  const liveProvider = {
    getComparisonData: jest.fn(),
  };

  const mockProvider = {
    getComparisonData: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Logger.prototype, 'warn').mockImplementation();
  });

  it('returns live data with live metadata when the live provider succeeds', async () => {
    liveProvider.getComparisonData.mockResolvedValue(liveComparison);

    const provider = new ResilientPlatformProvider(liveProvider, mockProvider as never);
    const result = await provider.getComparisonData('500081', ['milk']);

    expect(result.dataSource).toBe('live');
    expect(result.liveProviderFailed).toBe(false);
    expect(result.fallbackReason).toBeNull();
    expect(result.isMockData).toBe(false);
    expect(mockProvider.getComparisonData).not.toHaveBeenCalled();
  });

  it('falls back to mock data when the live provider fails', async () => {
    liveProvider.getComparisonData.mockRejectedValue(
      new Error('QuickCommerce API request timed out after 10000ms'),
    );
    mockProvider.getComparisonData.mockResolvedValue(mockComparison);

    const provider = new ResilientPlatformProvider(liveProvider, mockProvider as never);
    const result = await provider.getComparisonData('500081', ['milk']);

    expect(Logger.prototype.warn).toHaveBeenCalledWith(
      expect.stringContaining('timed out'),
    );
    expect(result.dataSource).toBe('mock_fallback');
    expect(result.liveProviderFailed).toBe(true);
    expect(result.fallbackReason).toBe('Live pricing provider unavailable');
    expect(result.isMockData).toBe(true);
    expect(mockProvider.getComparisonData).toHaveBeenCalledWith('500081', ['milk']);
  });
});
