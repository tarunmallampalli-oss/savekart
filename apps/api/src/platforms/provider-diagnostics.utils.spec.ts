import {
  formatProviderDiagnosticsBanner,
  getProviderDiagnostics,
  getQuickCommerceApiKeyStartupWarning,
  isQuickCommerceApiKeyPresent,
  mapSelectionToProviderName,
  shouldUseQuickCommerceRealApi,
} from './provider-diagnostics.utils';

describe('provider-diagnostics.utils', () => {
  describe('isQuickCommerceApiKeyPresent', () => {
    it('returns false for empty or whitespace keys', () => {
      expect(isQuickCommerceApiKeyPresent('')).toBe(false);
      expect(isQuickCommerceApiKeyPresent('   ')).toBe(false);
      expect(isQuickCommerceApiKeyPresent(undefined)).toBe(false);
    });

    it('returns true when a key is set', () => {
      expect(isQuickCommerceApiKeyPresent('qc_test_key')).toBe(true);
    });
  });

  describe('shouldUseQuickCommerceRealApi', () => {
    it('returns true only when env is true', () => {
      expect(shouldUseQuickCommerceRealApi('true')).toBe(true);
      expect(shouldUseQuickCommerceRealApi('false')).toBe(false);
    });
  });

  describe('mapSelectionToProviderName', () => {
    it('maps provider selections to class names', () => {
      expect(mapSelectionToProviderName('mock')).toBe('MockPlatformProvider');
      expect(mapSelectionToProviderName('third-party')).toBe('ThirdPartyQuickCommerceProvider');
      expect(mapSelectionToProviderName('zepto-live')).toBe('ZeptoLiveProvider');
      expect(mapSelectionToProviderName('live-generic')).toBe('LivePlatformProvider');
    });
  });

  describe('getProviderDiagnostics', () => {
    it('builds diagnostics from env flags', () => {
      const diagnostics = getProviderDiagnostics({
        USE_THIRD_PARTY_PROVIDER: 'true',
        USE_LIVE_PRICES: 'false',
        QUICKCOMMERCE_USE_REAL_API: 'true',
        LIVE_PLATFORM: 'zepto',
        QUICKCOMMERCE_API_KEY: 'secret-key',
      });

      expect(diagnostics).toEqual({
        useThirdPartyProvider: true,
        useLivePrices: false,
        quickCommerceRealApi: true,
        livePlatform: 'zepto',
        selectedProvider: 'ThirdPartyQuickCommerceProvider',
        quickCommerceApiKeyPresent: true,
      });
    });

    it('selects mock provider when third party and live modes are disabled', () => {
      const diagnostics = getProviderDiagnostics({
        USE_THIRD_PARTY_PROVIDER: 'false',
        USE_LIVE_PRICES: 'false',
        QUICKCOMMERCE_USE_REAL_API: 'false',
        LIVE_PLATFORM: 'zepto',
        QUICKCOMMERCE_API_KEY: '',
      });

      expect(diagnostics.selectedProvider).toBe('MockPlatformProvider');
      expect(diagnostics.quickCommerceApiKeyPresent).toBe(false);
    });
  });

  describe('formatProviderDiagnosticsBanner', () => {
    it('formats the startup diagnostics banner', () => {
      const banner = formatProviderDiagnosticsBanner({
        useThirdPartyProvider: true,
        useLivePrices: false,
        quickCommerceRealApi: true,
        livePlatform: 'zepto',
        selectedProvider: 'ThirdPartyQuickCommerceProvider',
        quickCommerceApiKeyPresent: true,
      });

      expect(banner).toContain('SaveKart Provider Diagnostics');
      expect(banner).toContain('USE_THIRD_PARTY_PROVIDER: true');
      expect(banner).toContain('Selected Provider:');
      expect(banner).toContain('ThirdPartyQuickCommerceProvider');
      expect(banner).toContain('QuickCommerce API Key:');
      expect(banner).toContain('Present');
    });
  });

  describe('getQuickCommerceApiKeyStartupWarning', () => {
    it('returns a warning when real API mode is enabled without a key', () => {
      expect(
        getQuickCommerceApiKeyStartupWarning({
          QUICKCOMMERCE_USE_REAL_API: 'true',
          QUICKCOMMERCE_API_KEY: '',
        }),
      ).toBe('WARNING:\nQuickCommerce real API mode enabled but API key is missing.');
    });

    it('returns null when real API mode is disabled', () => {
      expect(
        getQuickCommerceApiKeyStartupWarning({
          QUICKCOMMERCE_USE_REAL_API: 'false',
          QUICKCOMMERCE_API_KEY: '',
        }),
      ).toBeNull();
    });

    it('returns null when real API mode is enabled with a key', () => {
      expect(
        getQuickCommerceApiKeyStartupWarning({
          QUICKCOMMERCE_USE_REAL_API: 'true',
          QUICKCOMMERCE_API_KEY: 'qc_test_key',
        }),
      ).toBeNull();
    });
  });
});
