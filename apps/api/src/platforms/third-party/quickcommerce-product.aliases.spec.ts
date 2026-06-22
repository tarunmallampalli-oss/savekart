import { getProductMatchAliases, productNameMatchesAliases } from './quickcommerce-product.aliases';

describe('quickcommerce-product.aliases', () => {
  it('returns milk aliases for the milk slug', () => {
    expect(getProductMatchAliases('milk', 'milk')).toEqual(
      expect.arrayContaining(['milk', 'toned milk', 'fresh milk', 'taaza milk', 'amul milk']),
    );
  });

  it('matches product names case-insensitively using alias substrings', () => {
    expect(productNameMatchesAliases('Daily Health Toned Milk', getProductMatchAliases('milk'))).toBe(
      true,
    );
    expect(productNameMatchesAliases('Taaza Toned Fresh Milk | Pouch', getProductMatchAliases('milk'))).toBe(
      true,
    );
    expect(productNameMatchesAliases('Britannia Brown Bread', getProductMatchAliases('bread'))).toBe(
      true,
    );
    expect(productNameMatchesAliases('Table White Eggs', getProductMatchAliases('eggs'))).toBe(true);
    expect(productNameMatchesAliases('Random Detergent', getProductMatchAliases('milk'))).toBe(false);
  });
});
