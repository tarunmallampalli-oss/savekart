/**
 * Product-name aliases used to match QuickCommerce search results to cart items.
 * Matching is case-insensitive substring match against product.name.
 */
export const PRODUCT_MATCH_ALIASES: Record<string, string[]> = {
  milk: ['milk', 'toned milk', 'fresh milk', 'taaza milk', 'amul milk'],
  bread: ['bread', 'brown bread', 'white bread'],
  eggs: ['eggs', 'egg'],
};

export function getProductMatchAliases(slug: string, searchTerm?: string): string[] {
  const aliases = new Set<string>(PRODUCT_MATCH_ALIASES[slug] ?? [slug]);

  if (searchTerm?.trim()) {
    aliases.add(searchTerm.trim().toLowerCase());
  }

  aliases.add(slug);

  return [...aliases];
}

export function productNameMatchesAliases(productName: string, aliases: string[]): boolean {
  const normalizedName = productName.trim().toLowerCase();

  return aliases.some((alias) => normalizedName.includes(alias.trim().toLowerCase()));
}
