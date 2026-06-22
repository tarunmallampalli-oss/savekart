import type { CompareItem } from '@/lib/compare-items';
import { compareItemFromSlug } from '@/lib/compare-items';
import { isValidHyderabadPincode } from '@/lib/validators';

export function parseItemsParam(itemsParam: string | null): CompareItem[] {
  if (!itemsParam?.trim()) return [];

  return itemsParam
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((slug) => compareItemFromSlug(slug));
}

export function buildResultsPath(pincode: string, items: CompareItem[]): string {
  const params = new URLSearchParams();
  params.set('pincode', pincode.trim());
  params.set('items', items.map((item) => item.slug).join(','));
  return `/results?${params.toString()}`;
}

export function isValidCompareSearch(pincode: string, items: CompareItem[]): boolean {
  return isValidHyderabadPincode(pincode) && items.length > 0;
}
