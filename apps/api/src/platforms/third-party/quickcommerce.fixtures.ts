import type { QuickCommerceGroupSearchResponse } from './quickcommerce.types';

const DEFAULT_PLATFORMS = ['BlinkIt', 'Zepto', 'Swiggy'] as const;

/**
 * Sample-shaped fixtures based on docs/third-party-data-providers.md
 * and QuickCommerce API documentation examples.
 */
const PRODUCT_FIXTURES: Record<
  string,
  Record<(typeof DEFAULT_PLATFORMS)[number], QuickCommerceGroupSearchResponse['data']['results']['BlinkIt'][0]>
> = {
  milk: {
    BlinkIt: {
      id: '362674',
      name: 'Amul Taaza Toned Milk',
      brand: 'Amul',
      available: true,
      mrp: 72,
      offer_price: 72,
      quantity: '500 ml',
      platform: { name: 'BlinkIt', sla: '10 mins' },
    },
    Zepto: {
      id: 'zpt-8842',
      name: 'Amul Taaza Toned Fresh Milk',
      brand: 'Amul',
      available: true,
      mrp: 71,
      offer_price: 70,
      quantity: '500 ml',
      platform: { name: 'Zepto', sla: '12 mins' },
    },
    Swiggy: {
      id: 'sw-12001',
      name: 'Amul Taaza Homogenised Toned Milk',
      brand: 'Amul',
      available: true,
      mrp: 72,
      offer_price: 71,
      quantity: '500 ml',
      platform: { name: 'Swiggy', sla: '15 mins' },
    },
  },
  bread: {
    BlinkIt: {
      id: '501346',
      name: 'Britannia Brown Bread',
      brand: 'Britannia',
      available: true,
      mrp: 46,
      offer_price: 46,
      quantity: '400 g',
      platform: { name: 'BlinkIt', sla: '10 mins' },
    },
    Zepto: {
      id: 'zpt-1202',
      name: 'Britannia Brown Bread',
      brand: 'Britannia',
      available: true,
      mrp: 42,
      offer_price: 40,
      quantity: '400 g',
      platform: { name: 'Zepto', sla: '12 mins' },
    },
    Swiggy: {
      id: 'sw-22001',
      name: 'Britannia Brown Bread',
      brand: 'Britannia',
      available: true,
      mrp: 44,
      offer_price: 42,
      quantity: '400 g',
      platform: { name: 'Swiggy', sla: '15 mins' },
    },
  },
  eggs: {
    BlinkIt: {
      id: '778812',
      name: 'Table White Eggs',
      brand: null,
      available: true,
      mrp: 90,
      offer_price: 90,
      quantity: '6 pcs',
      platform: { name: 'BlinkIt', sla: '10 mins' },
    },
    Zepto: {
      id: 'zpt-3301',
      name: 'Table White Eggs',
      brand: null,
      available: true,
      mrp: 87,
      offer_price: 85,
      quantity: '6 pcs',
      platform: { name: 'Zepto', sla: '12 mins' },
    },
    Swiggy: {
      id: 'sw-33001',
      name: 'Table White Eggs',
      brand: null,
      available: true,
      mrp: 91,
      offer_price: 87,
      quantity: '6 pcs',
      platform: { name: 'Swiggy', sla: '15 mins' },
    },
  },
};

export function getQuickCommerceFixture(
  query: string,
  lat: number,
  lon: number,
): QuickCommerceGroupSearchResponse {
  const normalizedQuery = query.trim().toLowerCase();
  const fixtureKey = Object.keys(PRODUCT_FIXTURES).find((key) => normalizedQuery.includes(key)) ?? 'milk';
  const products = PRODUCT_FIXTURES[fixtureKey];

  return {
    status: 'success',
    request_id: 'fixture-request-id',
    credits_remaining: 100,
    data: {
      query,
      platforms: [...DEFAULT_PLATFORMS],
      lat,
      lon,
      credit_cost: DEFAULT_PLATFORMS.length,
      results: {
        BlinkIt: [products.BlinkIt],
        Zepto: [products.Zepto],
        Swiggy: [products.Swiggy],
      },
    },
  };
}
