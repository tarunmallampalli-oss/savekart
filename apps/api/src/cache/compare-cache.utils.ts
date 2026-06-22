export const COMPARE_CACHE_PREFIX = 'compare:';
export const COMPARE_CACHE_TTL_SECONDS = 300;

export function normalizeCacheItems(items: string[]): string[] {
  return [...items].map((item) => item.trim().toLowerCase()).sort();
}

export function buildCompareCacheKey(pincode: string, items: string[]): string {
  const sortedItems = normalizeCacheItems(items);
  return `${COMPARE_CACHE_PREFIX}${pincode.trim()}:${sortedItems.join('_')}`;
}
