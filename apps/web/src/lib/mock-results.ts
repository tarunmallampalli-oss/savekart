import type { CompareResponse } from '@savekart/shared';

export const MOCK_COMPARE_RESULT: CompareResponse = {
  winner: 'Zepto',
  savings: 24,
  cartTotal: 832,
  fastestPlatform: 'Blinkit',
  platforms: [
    {
      name: 'Zepto',
      total: 832,
      deliveryFee: 15,
      deliveryEtaMinutes: 12,
      isWinner: true,
      isFastest: false,
    },
    {
      name: 'Instamart',
      total: 845,
      deliveryFee: 15,
      deliveryEtaMinutes: 15,
      isWinner: false,
      isFastest: false,
    },
    {
      name: 'Blinkit',
      total: 856,
      deliveryFee: 10,
      deliveryEtaMinutes: 10,
      isWinner: false,
      isFastest: true,
    },
  ],
  items: [
    {
      name: 'Milk 1L',
      slug: 'milk',
      prices: { Zepto: 70, Instamart: 71, Blinkit: 72 },
      cheapestPlatform: 'Zepto',
    },
    {
      name: 'Bread',
      slug: 'bread',
      prices: { Zepto: 40, Instamart: 42, Blinkit: 46 },
      cheapestPlatform: 'Zepto',
    },
    {
      name: 'Eggs (6 pcs)',
      slug: 'eggs',
      prices: { Zepto: 85, Instamart: 87, Blinkit: 90 },
      cheapestPlatform: 'Zepto',
    },
    {
      name: 'Rice 1kg',
      slug: 'rice',
      prices: { Zepto: 185, Instamart: 188, Blinkit: 192 },
      cheapestPlatform: 'Zepto',
    },
    {
      name: 'Cooking Oil 1L',
      slug: 'cooking-oil',
      prices: { Zepto: 437, Instamart: 442, Blinkit: 446 },
      cheapestPlatform: 'Zepto',
    },
  ],
};

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
