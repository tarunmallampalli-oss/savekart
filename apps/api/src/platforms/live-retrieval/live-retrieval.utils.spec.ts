import { NotImplementedException } from '@nestjs/common';

import {
  assertAllPlatformsLiveRetrievalSupported,
  assertLiveRetrievalSupported,
  buildLiveRetrievalNotImplementedMessage,
  buildLiveRetrievalUnavailableMessage,
  DEFAULT_LIVE_RETRIEVAL_CONFIGS,
  isLiveRetrievalSupported,
} from './live-retrieval.utils';

describe('live-retrieval.utils', () => {
  it('marks disabled THIRD_PARTY_API configs as unsupported', () => {
    for (const config of DEFAULT_LIVE_RETRIEVAL_CONFIGS) {
      expect(isLiveRetrievalSupported(config)).toBe(false);
      expect(config.strategy).toBe('THIRD_PARTY_API');
    }
  });

  it('throws a clear message for disabled third-party platforms', () => {
    const zeptoConfig = DEFAULT_LIVE_RETRIEVAL_CONFIGS.find((config) => config.platform === 'Zepto')!;

    expect(() => assertLiveRetrievalSupported(zeptoConfig)).toThrow(NotImplementedException);
    expect(() => assertLiveRetrievalSupported(zeptoConfig)).toThrow(
      buildLiveRetrievalUnavailableMessage(zeptoConfig),
    );
  });

  it('throws not-implemented for enabled non-NOT_AVAILABLE strategies', () => {
    const config = {
      platform: 'Zepto' as const,
      strategy: 'OFFICIAL_API' as const,
      enabled: true,
    };

    expect(() => assertLiveRetrievalSupported(config)).toThrow(
      buildLiveRetrievalNotImplementedMessage(config),
    );
  });

  it('reports all platforms unavailable for default config', () => {
    expect(() => assertAllPlatformsLiveRetrievalSupported(DEFAULT_LIVE_RETRIEVAL_CONFIGS)).toThrow(
      'Live price comparison is not available for any platform: Zepto (THIRD_PARTY_API), Blinkit (THIRD_PARTY_API), Instamart (THIRD_PARTY_API)',
    );
  });
});
