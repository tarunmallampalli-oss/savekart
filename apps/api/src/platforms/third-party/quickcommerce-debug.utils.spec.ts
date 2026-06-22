import {
  buildQuickCommerceGroupSearchUrl,
  buildQuickCommerceSearchDebugSummary,
  extractProductCounts,
  extractSampleProducts,
  getTopLevelKeys,
} from './quickcommerce-debug.utils';
import { getQuickCommerceFixture } from './quickcommerce.fixtures';

describe('quickcommerce-debug.utils', () => {
  it('builds groupsearch URL with q, lat, lon, pincode, and platforms', () => {
    const url = buildQuickCommerceGroupSearchUrl('https://api.quickcommerceapi.com', {
      query: 'milk',
      pincode: '500081',
      lat: 17.4484,
      lon: 78.3908,
    });

    expect(url.toString()).toBe(
      'https://api.quickcommerceapi.com/v1/groupsearch?q=milk&lat=17.4484&lon=78.3908&platforms=BlinkIt%2CZepto%2CSwiggy&pincode=500081',
    );
  });

  it('extracts product counts from fixture groupsearch response', () => {
    const fixture = getQuickCommerceFixture('milk', 17.4484, 78.3908);

    expect(extractProductCounts(fixture)).toEqual({
      BlinkIt: 1,
      Zepto: 1,
      Swiggy: 1,
    });
    expect(getTopLevelKeys(fixture)).toEqual(
      expect.arrayContaining(['status', 'data', 'request_id', 'credits_remaining']),
    );
  });

  it('builds sanitized debug summary without API key fields', () => {
    const fixture = getQuickCommerceFixture('milk', 17.4484, 78.3908);
    const summary = buildQuickCommerceSearchDebugSummary({
      request: {
        query: 'milk',
        pincode: '500081',
        lat: 17.4484,
        lon: 78.3908,
        platforms: 'BlinkIt,Zepto,Swiggy',
        url: 'https://api.quickcommerceapi.com/v1/groupsearch?q=milk&lat=17.4484&lon=78.3908&platforms=BlinkIt,Zepto,Swiggy&pincode=500081',
      },
      status: 200,
      body: fixture,
    });

    expect(summary.status).toBe(200);
    expect(summary.productCounts).toEqual({ BlinkIt: 1, Zepto: 1, Swiggy: 1 });
    expect(summary.sampleProducts.length).toBeGreaterThan(0);
    expect(JSON.stringify(summary)).not.toContain('apiKey');
    expect(extractSampleProducts(fixture)[0]).toMatchObject({
      platform: expect.any(String),
      name: expect.any(String),
    });
  });
});
