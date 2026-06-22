import type { LiveRetrievalConfig, Platform } from '@savekart/shared';
import { PLATFORMS } from '@savekart/shared';
import { NotImplementedException } from '@nestjs/common';

export const DEFAULT_LIVE_RETRIEVAL_CONFIGS: LiveRetrievalConfig[] = [
  {
    platform: 'Zepto',
    strategy: 'THIRD_PARTY_API',
    enabled: false,
    notes: 'QuickCommerce API via ThirdPartyQuickCommerceProvider when USE_THIRD_PARTY_PROVIDER=true.',
  },
  {
    platform: 'Blinkit',
    strategy: 'THIRD_PARTY_API',
    enabled: false,
    notes: 'QuickCommerce API (BlinkIt) via ThirdPartyQuickCommerceProvider when USE_THIRD_PARTY_PROVIDER=true.',
  },
  {
    platform: 'Instamart',
    strategy: 'THIRD_PARTY_API',
    enabled: false,
    notes: 'QuickCommerce API (Swiggy/Instamart) via ThirdPartyQuickCommerceProvider when USE_THIRD_PARTY_PROVIDER=true.',
  },
];

export function buildLiveRetrievalUnavailableMessage(config: LiveRetrievalConfig): string {
  const noteSuffix = config.notes ? ` — ${config.notes}` : '';
  return `Live pricing for ${config.platform} is not available (strategy: ${config.strategy})${noteSuffix}`;
}

export function buildLiveRetrievalNotImplementedMessage(config: LiveRetrievalConfig): string {
  return `Live pricing for ${config.platform} via ${config.strategy} is not implemented yet`;
}

export function isLiveRetrievalSupported(config: LiveRetrievalConfig): boolean {
  return config.enabled && config.strategy !== 'NOT_AVAILABLE';
}

export function assertLiveRetrievalSupported(config: LiveRetrievalConfig): void {
  if (!config.enabled || config.strategy === 'NOT_AVAILABLE') {
    throw new NotImplementedException(buildLiveRetrievalUnavailableMessage(config));
  }

  throw new NotImplementedException(buildLiveRetrievalNotImplementedMessage(config));
}

export function assertAllPlatformsLiveRetrievalSupported(
  configs: LiveRetrievalConfig[],
  platforms: readonly Platform[] = PLATFORMS,
): void {
  const configByPlatform = new Map(configs.map((config) => [config.platform, config]));
  const unavailable = platforms.filter((platform) => {
    const config = configByPlatform.get(platform);

    if (!config) {
      return true;
    }

    return !isLiveRetrievalSupported(config);
  });

  if (unavailable.length === 0) {
    throw new NotImplementedException(
      'Live multi-platform comparison is not implemented yet for the configured strategies',
    );
  }

  if (unavailable.length === platforms.length) {
    throw new NotImplementedException(
      `Live price comparison is not available for any platform: ${unavailable
        .map((platform) => {
          const config = configByPlatform.get(platform);
          return config ? `${platform} (${config.strategy})` : platform;
        })
        .join(', ')}`,
    );
  }

  throw new NotImplementedException(
    `Live price comparison is not available for: ${unavailable
      .map((platform) => {
        const config = configByPlatform.get(platform);
        return config ? `${platform} (${config.strategy})` : platform;
      })
      .join(', ')}`,
  );
}
