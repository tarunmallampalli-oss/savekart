import { getQuickCommerceFixture } from './quickcommerce.fixtures';
import { QuickCommerceClient, resolveQuickCommerceTimeoutMs } from './quickcommerce.client';

describe('QuickCommerceClient', () => {
  it('returns fixture data when real API calls are disabled', async () => {
    const client = new QuickCommerceClient({
      baseUrl: 'https://api.quickcommerceapi.com',
      apiKey: '',
      useRealApi: false,
      debug: false,
      timeoutMs: 10_000,
    });

    const response = await client.searchProducts({
      query: 'milk',
      pincode: '500081',
      lat: 17.4484,
      lon: 78.3908,
    });

    expect(response).toEqual(getQuickCommerceFixture('milk', 17.4484, 78.3908));
  });

  it('returns debug summary without exposing the API key', async () => {
    const client = new QuickCommerceClient({
      baseUrl: 'https://api.quickcommerceapi.com',
      apiKey: 'secret-key',
      useRealApi: false,
      debug: false,
      timeoutMs: 10_000,
    });

    const summary = await client.searchProductsDebugSummary({
      query: 'milk',
      pincode: '500081',
      lat: 17.4484,
      lon: 78.3908,
    });

    expect(summary.request.query).toBe('milk');
    expect(summary.request.pincode).toBe('500081');
    expect(summary.productCounts).toEqual({ BlinkIt: 1, Zepto: 1, Swiggy: 1 });
    expect(JSON.stringify(summary)).not.toContain('secret-key');
  });

  it('defaults timeout configuration to 10 seconds', () => {
    expect(resolveQuickCommerceTimeoutMs(undefined)).toBe(10_000);
    expect(resolveQuickCommerceTimeoutMs('15000')).toBe(15_000);
  });
});
