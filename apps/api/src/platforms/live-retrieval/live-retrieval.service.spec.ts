import { NotImplementedException } from '@nestjs/common';

import { LiveRetrievalService } from './live-retrieval.service';
import { DEFAULT_LIVE_RETRIEVAL_CONFIGS } from './live-retrieval.utils';

describe('LiveRetrievalService', () => {
  const service = new LiveRetrievalService();

  it('returns default configs for all platforms', () => {
    expect(service.getAllConfigs()).toEqual(DEFAULT_LIVE_RETRIEVAL_CONFIGS);
    expect(service.getConfig('Blinkit').strategy).toBe('THIRD_PARTY_API');
  });

  it('rejects unsupported platform retrieval', () => {
    expect(() => service.assertPlatformSupported('Zepto')).toThrow(NotImplementedException);
  });

  it('rejects multi-platform comparison when all strategies are disabled', () => {
    expect(() => service.assertComparisonSupported()).toThrow(
      'Live price comparison is not available for any platform',
    );
  });
});
