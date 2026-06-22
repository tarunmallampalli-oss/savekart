'use client';

import { Loader2, ShoppingBag, Sparkles, TrendingDown } from 'lucide-react';

import { useCatalogSuggestions } from '@/hooks/use-catalog-suggestions';
import { hasCompareItem, type CompareItem } from '@/lib/compare-items';
import { cn } from '@/lib/utils';

interface PopularSearchesProps {
  items: CompareItem[];
  onSelectItem: (item: CompareItem) => void;
  className?: string;
}

export function PopularSearches({ items, onSelectItem, className }: PopularSearchesProps) {
  const { products, isLoading } = useCatalogSuggestions(5);

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-secondary" />
        <p className="text-sm font-semibold text-foreground">Popular Searches</p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading products...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {products.map((product) => {
            const isSelected = hasCompareItem(items, product.slug);

            return (
              <button
                key={product.slug}
                type="button"
                onClick={() => onSelectItem(product)}
                disabled={isSelected}
                className={cn(
                  'group relative overflow-hidden rounded-xl border p-4 text-left transition-all duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  isSelected
                    ? 'border-primary/40 bg-primary/10 shadow-inner'
                    : 'border-border/70 bg-white shadow-sm hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10',
                )}
              >
                <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-gradient-to-br from-primary/20 to-emerald-400/20 opacity-40 blur-xl transition-opacity group-hover:opacity-60" />
                <div className="relative flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-md">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">{product.displayName}</p>
                    <p className="text-xs text-muted-foreground">
                      {isSelected ? 'Added to list' : 'Tap to add'}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2 rounded-lg border border-dashed border-primary/25 bg-primary/5 px-3 py-2.5">
        <TrendingDown className="h-4 w-4 shrink-0 text-primary" />
        <p className="text-xs text-muted-foreground">
          Most users compare <span className="font-medium text-foreground">3–5 items</span> per search.
        </p>
      </div>
    </div>
  );
}
