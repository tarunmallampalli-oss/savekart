import type { ProductSearchResult } from '@savekart/shared';

export interface CompareItem {
  slug: string;
  displayName: string;
}

export function formatSlugDisplay(slug: string): string {
  return slug
    .trim()
    .replace(/_/g, ' ')
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function toCompareItem(product: ProductSearchResult): CompareItem {
  return {
    slug: product.slug,
    displayName: formatSlugDisplay(product.slug),
  };
}

export function compareItemFromSlug(slug: string): CompareItem {
  return {
    slug,
    displayName: formatSlugDisplay(slug),
  };
}

export function hasCompareItem(items: CompareItem[], slug: string): boolean {
  return items.some((item) => item.slug === slug);
}
