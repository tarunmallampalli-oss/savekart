import {
  calculateAverageSavings,
  calculateWinnerStats,
  countTopProducts,
  findMostPopularPincode,
  type SearchRow,
} from './analytics.utils';

function makeSearch(
  partial: Partial<SearchRow> & Pick<SearchRow, 'items' | 'winner' | 'savings' | 'pincode'>,
): SearchRow {
  return {
    createdAt: new Date('2026-06-22T10:00:00.000Z'),
    ...partial,
  };
}

describe('analytics.utils', () => {
  const sampleSearches: SearchRow[] = [
    makeSearch({
      pincode: '500081',
      items: ['milk', 'bread'],
      winner: 'Zepto',
      savings: 10,
    }),
    makeSearch({
      pincode: '500081',
      items: ['milk', 'eggs'],
      winner: 'Zepto',
      savings: 14,
    }),
    makeSearch({
      pincode: '500032',
      items: ['bread', 'rice'],
      winner: 'Instamart',
      savings: 8,
    }),
    makeSearch({
      pincode: '500081',
      items: ['rice'],
      winner: 'Zepto',
      savings: 4,
    }),
    makeSearch({
      pincode: '500032',
      items: ['Milk'],
      winner: 'Blinkit',
      savings: 6,
    }),
  ];

  describe('countTopProducts', () => {
    it('returns products sorted by count descending', () => {
      expect(countTopProducts(sampleSearches)).toEqual([
        { name: 'milk', count: 3 },
        { name: 'bread', count: 2 },
        { name: 'rice', count: 2 },
        { name: 'eggs', count: 1 },
      ]);
    });

    it('respects the result limit', () => {
      expect(countTopProducts(sampleSearches, 2)).toEqual([
        { name: 'milk', count: 3 },
        { name: 'bread', count: 2 },
      ]);
    });
  });

  describe('calculateWinnerStats', () => {
    it('returns wins and percentages for each platform', () => {
      expect(calculateWinnerStats(sampleSearches)).toEqual({
        Zepto: { wins: 3, percentage: 60 },
        Blinkit: { wins: 1, percentage: 20 },
        Instamart: { wins: 1, percentage: 20 },
      });
    });

    it('returns zeroed stats when there are no searches', () => {
      expect(calculateWinnerStats([])).toEqual({
        Zepto: { wins: 0, percentage: 0 },
        Blinkit: { wins: 0, percentage: 0 },
        Instamart: { wins: 0, percentage: 0 },
      });
    });
  });

  describe('calculateAverageSavings', () => {
    it('returns rounded average savings', () => {
      expect(calculateAverageSavings(sampleSearches)).toBe(8);
    });

    it('returns 0 when there are no searches', () => {
      expect(calculateAverageSavings([])).toBe(0);
    });
  });

  describe('findMostPopularPincode', () => {
    it('returns the pincode with the highest search count', () => {
      expect(findMostPopularPincode(sampleSearches)).toBe('500081');
    });

    it('returns null when there are no searches', () => {
      expect(findMostPopularPincode([])).toBeNull();
    });
  });
});
