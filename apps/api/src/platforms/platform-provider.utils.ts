export type LivePlatformName = 'zepto';

export function shouldUseThirdPartyProvider(
  value = process.env.USE_THIRD_PARTY_PROVIDER,
): boolean {
  return value === 'true';
}

export function shouldUseLivePrices(value = process.env.USE_LIVE_PRICES): boolean {
  return value === 'true';
}

export function isZeptoLivePlatform(value = process.env.LIVE_PLATFORM): boolean {
  return value === 'zepto';
}

export interface PlatformProviderEnv {
  useThirdPartyProvider?: string;
  useLivePrices?: string;
  livePlatform?: string;
}

export type PlatformProviderSelection =
  | 'third-party'
  | 'mock'
  | 'zepto-live'
  | 'live-generic';

export function resolvePlatformProviderSelection(
  env: PlatformProviderEnv = {},
): PlatformProviderSelection {
  if (shouldUseThirdPartyProvider(env.useThirdPartyProvider)) {
    return 'third-party';
  }

  if (!shouldUseLivePrices(env.useLivePrices)) {
    return 'mock';
  }

  if (isZeptoLivePlatform(env.livePlatform)) {
    return 'zepto-live';
  }

  return 'live-generic';
}

export function selectPlatformProvider<T>(options: {
  mock: T;
  thirdParty: T;
  zeptoLive: T;
  liveGeneric: T;
  env?: PlatformProviderEnv;
}): T {
  const selection = resolvePlatformProviderSelection(options.env);

  switch (selection) {
    case 'third-party':
      return options.thirdParty;
    case 'zepto-live':
      return options.zeptoLive;
    case 'live-generic':
      return options.liveGeneric;
    default:
      return options.mock;
  }
}
