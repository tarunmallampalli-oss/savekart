import { getQuickCommerceFixture } from './quickcommerce.fixtures';
import { getProductOfferPrice } from './quickcommerce-price.utils';
import {
  buildQuickCommerceMatchDebugResult,
  mapQuickCommercePlatformName,
  mapResponse,
  mapSearchResponseToCartItem,
  mergePlatformDeliveryFromSearch,
  parseSlaToMinutes,
  pickBestMatchingProduct,
  pickBestProduct,
  scoreProductCandidate,
} from './quickcommerce.mapper';
import { getProductMatchAliases } from './quickcommerce-product.aliases';
import type { QuickCommerceGroupSearchResponse } from './quickcommerce.types';

describe('quickcommerce.mapper', () => {
  const platformDelivery = {
    Blinkit: { deliveryFee: 10, deliveryEtaMinutes: 10 },
    Zepto: { deliveryFee: 15, deliveryEtaMinutes: 12 },
    Instamart: { deliveryFee: 15, deliveryEtaMinutes: 15 },
  };

  describe('parseSlaToMinutes', () => {
    it('parses minute-based SLA strings', () => {
      expect(parseSlaToMinutes('8 mins')).toBe(8);
      expect(parseSlaToMinutes('15 min')).toBe(15);
    });

    it('returns null for missing SLA', () => {
      expect(parseSlaToMinutes(undefined)).toBeNull();
    });
  });

  describe('mapQuickCommercePlatformName', () => {
    it('maps QuickCommerce platform names to SaveKart platforms', () => {
      expect(mapQuickCommercePlatformName('BlinkIt')).toBe('Blinkit');
      expect(mapQuickCommercePlatformName('Zepto')).toBe('Zepto');
      expect(mapQuickCommercePlatformName('Swiggy')).toBe('Instamart');
    });
  });

  describe('getProductOfferPrice', () => {
    it('falls back to price and mrp when offer_price is missing', () => {
      expect(
        getProductOfferPrice({
          id: '1',
          name: 'Daily Health Toned Milk',
          available: true,
          price: 32,
        }),
      ).toBe(32);
    });
  });

  describe('pickBestProduct', () => {
    it('selects the lowest offer_price among available products', () => {
      const best = pickBestProduct([
        {
          id: '1',
          name: 'A',
          available: true,
          mrp: 100,
          offer_price: 95,
        },
        {
          id: '2',
          name: 'B',
          available: true,
          mrp: 100,
          offer_price: 90,
        },
      ]);

      expect(best?.id).toBe('2');
    });
  });

  describe('pickBestMatchingProduct', () => {
    it('prefers available milk products with exact alias matches and lower price', () => {
      const aliases = getProductMatchAliases('milk');
      const best = pickBestMatchingProduct(
        [
          {
            id: 'sw-1',
            name: 'Daily Health Toned Milk',
            available: true,
            price: 32,
          },
          {
            id: 'z-1',
            name: 'Taaza Toned Fresh Milk | Pouch',
            available: true,
            offer_price: 30,
          },
          {
            id: 'z-2',
            name: 'Toned Fresh Milk | Pouch',
            available: true,
            offer_price: 32,
          },
        ],
        aliases,
      );

      expect(best?.id).toBe('z-1');
      expect(scoreProductCandidate(best!, aliases)).toBeGreaterThan(0);
    });
  });

  describe('mapSearchResponseToCartItem', () => {
    it('maps a groupsearch fixture into cart item prices', () => {
      const response = getQuickCommerceFixture('milk', 17.4484, 78.3908);
      const cartItem = mapSearchResponseToCartItem('milk', 'milk', response);

      expect(cartItem).toEqual({
        slug: 'milk',
        displayName: expect.any(String),
        prices: {
          Blinkit: 72,
          Zepto: 70,
          Instamart: 71,
        },
      });
    });

    it('matches real-api shaped milk products using price fallback', () => {
      const response: QuickCommerceGroupSearchResponse = {
        status: 'success',
        data: {
          query: 'milk',
          platforms: ['BlinkIt', 'Zepto', 'Swiggy'],
          lat: 17.4484,
          lon: 78.3908,
          results: {
            Swiggy: [
              {
                id: 'sw-1',
                name: 'Daily Health Toned Milk',
                available: true,
                offer_price: 0,
                price: '32',
              },
            ],
            Zepto: [
              {
                id: 'z-2',
                name: 'Toned Fresh Milk | Pouch',
                available: true,
                offer_price: 32,
              },
              {
                id: 'z-1',
                name: 'Taaza Toned Fresh Milk | Pouch',
                available: true,
                offer_price: 30,
              },
            ],
            BlinkIt: [
              {
                id: 'b-1',
                name: 'Taaza Toned Milk',
                available: true,
                offer_price: 30,
              },
            ],
          },
        },
      };

      const cartItem = mapSearchResponseToCartItem('milk', 'milk', response);

      expect(cartItem).toEqual({
        slug: 'milk',
        displayName: expect.any(String),
        prices: {
          Blinkit: 30,
          Zepto: 30,
          Instamart: 32,
        },
      });
    });
  });

  describe('buildQuickCommerceMatchDebugResult', () => {
    it('returns matched and selected products per platform', () => {
      const response = getQuickCommerceFixture('milk', 17.4484, 78.3908);
      const result = buildQuickCommerceMatchDebugResult('milk', 'milk', response);

      expect(result.requestedItem).toBe('milk');
      expect(result.platforms).toHaveLength(3);
      expect(result.selectedProducts.Zepto).toBeDefined();
      expect(result.cartItem).not.toBeNull();
    });
  });

  describe('mergePlatformDeliveryFromSearch', () => {
    it('overrides ETA minutes from platform SLA when present', () => {
      const response = getQuickCommerceFixture('milk', 17.4484, 78.3908);
      const merged = mergePlatformDeliveryFromSearch(platformDelivery, [response]);

      expect(merged.Blinkit.deliveryEtaMinutes).toBe(10);
      expect(merged.Zepto.deliveryEtaMinutes).toBe(12);
      expect(merged.Instamart.deliveryEtaMinutes).toBe(15);
      expect(merged.Blinkit.deliveryFee).toBe(10);
    });
  });

  describe('mapResponse', () => {
    it('builds ComparisonData with winner, savings, and platform summaries', () => {
      const milk = mapSearchResponseToCartItem(
        'milk',
        'milk',
        getQuickCommerceFixture('milk', 17.4484, 78.3908),
      );
      const bread = mapSearchResponseToCartItem(
        'bread',
        'bread',
        getQuickCommerceFixture('bread', 17.4484, 78.3908),
      );
      const eggs = mapSearchResponseToCartItem(
        'eggs',
        'eggs',
        getQuickCommerceFixture('eggs', 17.4484, 78.3908),
      );

      const comparison = mapResponse([milk!, bread!, eggs!], platformDelivery, {
        isMockData: false,
      });

      expect(comparison.winner).toBe('Zepto');
      expect(comparison.cartTotal).toBe(210);
      expect(comparison.savings).toBe(8);
      expect(comparison.fastestPlatform).toBe('Blinkit');
      expect(comparison.isMockData).toBe(false);
      expect(comparison.items).toHaveLength(3);
      expect(comparison.platforms).toHaveLength(3);
    });
  });
});
