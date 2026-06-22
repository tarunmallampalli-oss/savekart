import { Logger } from '@nestjs/common';

import { ProviderDiagnosticsService } from './provider-diagnostics.service';

describe('ProviderDiagnosticsService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('logs diagnostics banner on module init', () => {
    process.env.USE_THIRD_PARTY_PROVIDER = 'true';
    process.env.USE_LIVE_PRICES = 'false';
    process.env.QUICKCOMMERCE_USE_REAL_API = 'false';
    process.env.LIVE_PLATFORM = 'zepto';
    process.env.QUICKCOMMERCE_API_KEY = '';

    const logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    const warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation();

    const service = new ProviderDiagnosticsService();
    service.onModuleInit();

    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('SaveKart Provider Diagnostics'));
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('ThirdPartyQuickCommerceProvider'));
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('logs warning when real API mode is enabled without an API key', () => {
    process.env.QUICKCOMMERCE_USE_REAL_API = 'true';
    process.env.QUICKCOMMERCE_API_KEY = '';

    jest.spyOn(Logger.prototype, 'log').mockImplementation();
    const warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation();

    const service = new ProviderDiagnosticsService();
    service.onModuleInit();

    expect(warnSpy).toHaveBeenCalledWith(
      'WARNING:\nQuickCommerce real API mode enabled but API key is missing.',
    );
  });

  it('returns diagnostics without exposing the API key', () => {
    process.env.USE_THIRD_PARTY_PROVIDER = 'true';
    process.env.QUICKCOMMERCE_API_KEY = 'secret-key';

    const service = new ProviderDiagnosticsService();
    const diagnostics = service.getDiagnostics();

    expect(diagnostics.quickCommerceApiKeyPresent).toBe(true);
    expect(diagnostics).not.toHaveProperty('quickCommerceApiKey');
    expect(JSON.stringify(diagnostics)).not.toContain('secret-key');
  });
});
