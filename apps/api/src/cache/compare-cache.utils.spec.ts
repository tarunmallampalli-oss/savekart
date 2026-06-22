import {
  buildCompareCacheKey,
  COMPARE_CACHE_PREFIX,
  normalizeCacheItems,
} from './compare-cache.utils';

describe('compare-cache.utils', () => {
  it('normalizes and sorts items for stable cache keys', () => {
    expect(normalizeCacheItems(['Eggs', ' Milk ', 'bread'])).toEqual([
      'bread',
      'eggs',
      'milk',
    ]);
  });

  it('builds compare cache keys with sorted items', () => {
    expect(buildCompareCacheKey('500081', ['milk', 'bread', 'eggs'])).toBe(
      `${COMPARE_CACHE_PREFIX}500081:bread_eggs_milk`,
    );
  });

  it('produces the same key regardless of item order', () => {
    const first = buildCompareCacheKey('500081', ['milk', 'bread', 'eggs']);
    const second = buildCompareCacheKey('500081', ['eggs', 'bread', 'milk']);

    expect(first).toBe(second);
    expect(first).toBe(`${COMPARE_CACHE_PREFIX}500081:bread_eggs_milk`);
  });
});
