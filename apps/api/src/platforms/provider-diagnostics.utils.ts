import {
  resolvePlatformProviderSelection,
  shouldUseLivePrices,
  shouldUseThirdPartyProvider,
  type PlatformProviderSelection,
} from './platform-provider.utils';

export interface ProviderDiagnostics {
  useThirdPartyProvider: boolean;
  useLivePrices: boolean;
  quickCommerceRealApi: boolean;
  livePlatform: string;
  selectedProvider: string;
  quickCommerceApiKeyPresent: boolean;
}

export function shouldUseQuickCommerceRealApi(value = process.env.QUICKCOMMERCE_USE_REAL_API): boolean {
  return value === 'true';
}

export function isQuickCommerceApiKeyPresent(apiKey = process.env.QUICKCOMMERCE_API_KEY): boolean {
  return (apiKey?.trim() ?? '').length > 0;
}

export function mapSelectionToProviderName(selection: PlatformProviderSelection): string {
  switch (selection) {
    case 'third-party':
      return 'ThirdPartyQuickCommerceProvider';
    case 'zepto-live':
      return 'ZeptoLiveProvider';
    case 'live-generic':
      return 'LivePlatformProvider';
    default:
      return 'MockPlatformProvider';
  }
}

export function getProviderDiagnostics(env: NodeJS.ProcessEnv = process.env): ProviderDiagnostics {
  const selection = resolvePlatformProviderSelection({
    useThirdPartyProvider: env.USE_THIRD_PARTY_PROVIDER,
    useLivePrices: env.USE_LIVE_PRICES,
    livePlatform: env.LIVE_PLATFORM,
  });

  return {
    useThirdPartyProvider: shouldUseThirdPartyProvider(env.USE_THIRD_PARTY_PROVIDER),
    useLivePrices: shouldUseLivePrices(env.USE_LIVE_PRICES),
    quickCommerceRealApi: shouldUseQuickCommerceRealApi(env.QUICKCOMMERCE_USE_REAL_API),
    livePlatform: env.LIVE_PLATFORM ?? '',
    selectedProvider: mapSelectionToProviderName(selection),
    quickCommerceApiKeyPresent: isQuickCommerceApiKeyPresent(env.QUICKCOMMERCE_API_KEY),
  };
}

export function formatProviderDiagnosticsBanner(diagnostics: ProviderDiagnostics): string {
  const apiKeyStatus = diagnostics.quickCommerceApiKeyPresent ? 'Present' : 'Missing';

  return [
    '==================================================',
    'SaveKart Provider Diagnostics',
    '==================================================',
    '',
    `USE_THIRD_PARTY_PROVIDER: ${diagnostics.useThirdPartyProvider}`,
    `USE_LIVE_PRICES: ${diagnostics.useLivePrices}`,
    `QUICKCOMMERCE_USE_REAL_API: ${diagnostics.quickCommerceRealApi}`,
    `LIVE_PLATFORM: ${diagnostics.livePlatform}`,
    '',
    'Selected Provider:',
    diagnostics.selectedProvider,
    '',
    'QuickCommerce API Key:',
    apiKeyStatus,
    '',
    '==================================================',
  ].join('\n');
}

export function getQuickCommerceApiKeyStartupWarning(
  env: NodeJS.ProcessEnv = process.env,
): string | null {
  if (
    shouldUseQuickCommerceRealApi(env.QUICKCOMMERCE_USE_REAL_API) &&
    !isQuickCommerceApiKeyPresent(env.QUICKCOMMERCE_API_KEY)
  ) {
    return 'WARNING:\nQuickCommerce real API mode enabled but API key is missing.';
  }

  return null;
}
