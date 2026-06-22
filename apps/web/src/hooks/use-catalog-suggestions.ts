'use client';

import type { ProductSearchResult } from '@savekart/shared';
import { useEffect, useState } from 'react';

import { searchProducts } from '@/lib/api';
import { toCompareItem, type CompareItem } from '@/lib/compare-items';

function mergeUniqueProducts(results: ProductSearchResult[][]): CompareItem[] {
  const seen = new Set<string>();
  const merged: CompareItem[] = [];

  for (const batch of results) {
    for (const product of batch) {
      if (seen.has(product.slug)) {
        continue;
      }

      seen.add(product.slug);
      merged.push(toCompareItem(product));
    }
  }

  return merged;
}

export function useCatalogSuggestions(limit = 8): {
  products: CompareItem[];
  isLoading: boolean;
} {
  const [products, setProducts] = useState<CompareItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    void Promise.all([searchProducts('a'), searchProducts('t'), searchProducts('o')])
      .then((results) => {
        if (cancelled) {
          return;
        }

        setProducts(mergeUniqueProducts(results).slice(0, limit));
      })
      .catch(() => {
        if (!cancelled) {
          setProducts([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [limit]);

  return { products, isLoading };
}
