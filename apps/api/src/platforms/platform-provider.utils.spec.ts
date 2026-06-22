import {
  resolvePlatformProviderSelection,
  selectPlatformProvider,
  shouldUseLivePrices,
  shouldUseThirdPartyProvider,
  isZeptoLivePlatform,
} from './platform-provider.utils';

describe('platform provider selection', () => {
  const mock = { name: 'mock' };
  const thirdParty = { name: 'third-party' };
  const zeptoLive = { name: 'zepto-live' };
  const liveGeneric = { name: 'live-generic' };

  describe('shouldUseThirdPartyProvider', () => {
    it('returns false when USE_THIRD_PARTY_PROVIDER is false', () => {
      expect(shouldUseThirdPartyProvider('false')).toBe(false);
    });

    it('returns false when USE_THIRD_PARTY_PROVIDER is unset', () => {
      expect(shouldUseThirdPartyProvider(undefined)).toBe(false);
    });

    it('returns true when USE_THIRD_PARTY_PROVIDER is true', () => {
      expect(shouldUseThirdPartyProvider('true')).toBe(true);
    });
  });

  describe('shouldUseLivePrices', () => {
    it('returns false when USE_LIVE_PRICES is false', () => {
      expect(shouldUseLivePrices('false')).toBe(false);
    });

    it('returns false when USE_LIVE_PRICES is unset', () => {
      expect(shouldUseLivePrices(undefined)).toBe(false);
    });

    it('returns true when USE_LIVE_PRICES is true', () => {
      expect(shouldUseLivePrices('true')).toBe(true);
    });
  });

  describe('isZeptoLivePlatform', () => {
    it('returns true when LIVE_PLATFORM is zepto', () => {
      expect(isZeptoLivePlatform('zepto')).toBe(true);
    });

    it('returns false for other platforms', () => {
      expect(isZeptoLivePlatform('blinkit')).toBe(false);
      expect(isZeptoLivePlatform(undefined)).toBe(false);
    });
  });

  describe('resolvePlatformProviderSelection', () => {
    it('selects third-party when USE_THIRD_PARTY_PROVIDER is true', () => {
      expect(
        resolvePlatformProviderSelection({
          useThirdPartyProvider: 'true',
          useLivePrices: 'true',
          livePlatform: 'zepto',
        }),
      ).toBe('third-party');
    });

    it('selects mock when USE_LIVE_PRICES is false and third party is disabled', () => {
      expect(
        resolvePlatformProviderSelection({
          useThirdPartyProvider: 'false',
          useLivePrices: 'false',
          livePlatform: 'zepto',
        }),
      ).toBe('mock');
    });

    it('selects zepto-live when live mode is enabled for zepto', () => {
      expect(
        resolvePlatformProviderSelection({
          useThirdPartyProvider: 'false',
          useLivePrices: 'true',
          livePlatform: 'zepto',
        }),
      ).toBe('zepto-live');
    });

    it('selects generic live provider when live mode is enabled without zepto', () => {
      expect(
        resolvePlatformProviderSelection({
          useThirdPartyProvider: 'false',
          useLivePrices: 'true',
          livePlatform: 'blinkit',
        }),
      ).toBe('live-generic');
    });
  });

  describe('selectPlatformProvider', () => {
    it('returns third-party provider when USE_THIRD_PARTY_PROVIDER is true', () => {
      expect(
        selectPlatformProvider({
          mock,
          thirdParty,
          zeptoLive,
          liveGeneric,
          env: {
            useThirdPartyProvider: 'true',
            useLivePrices: 'true',
            livePlatform: 'zepto',
          },
        }),
      ).toBe(thirdParty);
    });

    it('returns mock provider when USE_LIVE_PRICES is false', () => {
      expect(
        selectPlatformProvider({
          mock,
          thirdParty,
          zeptoLive,
          liveGeneric,
          env: { useThirdPartyProvider: 'false', useLivePrices: 'false', livePlatform: 'zepto' },
        }),
      ).toBe(mock);
    });

    it('returns ZeptoLiveProvider when USE_LIVE_PRICES is true and LIVE_PLATFORM is zepto', () => {
      expect(
        selectPlatformProvider({
          mock,
          thirdParty,
          zeptoLive,
          liveGeneric,
          env: { useThirdPartyProvider: 'false', useLivePrices: 'true', livePlatform: 'zepto' },
        }),
      ).toBe(zeptoLive);
    });

    it('returns generic live provider for other live platforms', () => {
      expect(
        selectPlatformProvider({
          mock,
          thirdParty,
          zeptoLive,
          liveGeneric,
          env: { useThirdPartyProvider: 'false', useLivePrices: 'true', livePlatform: 'blinkit' },
        }),
      ).toBe(liveGeneric);
    });
  });
});
