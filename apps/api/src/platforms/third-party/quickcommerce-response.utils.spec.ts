import {
  getMissingPlatforms,
  normalizeGroupSearchResponse,
  normalizePlatformKey,
} from './quickcommerce-response.utils';

describe('quickcommerce-response.utils', () => {
  it('normalizes platform keys', () => {
    expect(normalizePlatformKey('blinkit')).toBe('BlinkIt');
    expect(normalizePlatformKey('Swiggy')).toBe('Swiggy');
    expect(normalizePlatformKey('instamart')).toBe('Swiggy');
  });

  it('builds results from flat products arrays', () => {
    const normalized = normalizeGroupSearchResponse({
      status: 'success',
      data: {
        query: 'milk',
        products: [
          {
            id: '1',
            name: 'Toned Milk',
            available: true,
            offer_price: 30,
            platform: { name: 'Swiggy' },
          },
          {
            id: '2',
            name: 'Toned Milk',
            available: true,
            offer_price: 31,
            platform: { name: 'BlinkIt' },
          },
        ],
      },
    });

    expect(normalized.data.results.Swiggy).toHaveLength(1);
    expect(normalized.data.results.BlinkIt).toHaveLength(1);
    expect(getMissingPlatforms(normalized)).toEqual(['Zepto']);
  });

  it('normalizes lowercase platform keys in results', () => {
    const normalized = normalizeGroupSearchResponse({
      status: 'success',
      data: {
        query: 'milk',
        results: {
          blinkit: [{ id: '1', name: 'Milk', available: true, offer_price: 30 }],
          zepto: [{ id: '2', name: 'Milk', available: true, offer_price: 29 }],
          swiggy: [{ id: '3', name: 'Milk', available: true, offer_price: 31 }],
        },
      },
    });

    expect(getMissingPlatforms(normalized)).toEqual([]);
  });
});
