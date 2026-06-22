'use client';

import type { ProductSearchResult } from '@savekart/shared';
import { Loader2, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCatalogSuggestions } from '@/hooks/use-catalog-suggestions';
import { useDebouncedValue } from '@/hooks/use-debounce';
import { searchProducts } from '@/lib/api';
import {
  formatSlugDisplay,
  hasCompareItem,
  toCompareItem,
  type CompareItem,
} from '@/lib/compare-items';
import { cn } from '@/lib/utils';

interface ItemSearchProps {
  items: CompareItem[];
  onAddItem: (item: CompareItem) => void;
  className?: string;
}

export function ItemSearch({ items, onAddItem, className }: ItemSearchProps) {
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<ProductSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const debouncedQuery = useDebouncedValue(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);
  const { products: exampleProducts } = useCatalogSuggestions(6);

  useEffect(() => {
    const trimmedQuery = debouncedQuery.trim();

    if (!trimmedQuery) {
      setSuggestions([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void searchProducts(trimmedQuery)
      .then((results) => {
        if (cancelled) {
          return;
        }

        setSuggestions(results);
        setIsOpen(results.length > 0);
        setHighlightedIndex(-1);
      })
      .catch(() => {
        if (!cancelled) {
          setSuggestions([]);
          setIsOpen(false);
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
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeSuggestions = () => {
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const addProduct = (product: ProductSearchResult) => {
    if (hasCompareItem(items, product.slug)) {
      setError('This item is already in your list.');
      return;
    }

    onAddItem(toCompareItem(product));
    setQuery('');
    setError('');
    closeSuggestions();
  };

  const handleSelectSuggestion = (product: ProductSearchResult) => {
    addProduct(product);
  };

  const handleExampleClick = (product: CompareItem) => {
    if (hasCompareItem(items, product.slug)) {
      return;
    }

    onAddItem(product);
    setError('');
  };

  const handleAddFromAutocomplete = () => {
    if (isOpen && highlightedIndex >= 0 && availableSuggestions[highlightedIndex]) {
      handleSelectSuggestion(availableSuggestions[highlightedIndex]);
      return;
    }

    if (availableSuggestions.length === 1) {
      handleSelectSuggestion(availableSuggestions[0]);
      return;
    }

    setError('Select a product from the suggestions.');
  };

  const availableSuggestions = suggestions.filter(
    (product) => !hasCompareItem(items, product.slug),
  );

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor="item-search">Add Grocery Items</Label>
      <div className="flex gap-2">
        <div ref={containerRef} className="relative min-w-0 flex-1">
          <Input
            id="item-search"
            placeholder="Search for items (e.g., Tomato, Onion, Potato)"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (error) setError('');
              if (event.target.value.trim()) {
                setIsOpen(true);
              }
            }}
            onFocus={() => {
              if (availableSuggestions.length > 0) {
                setIsOpen(true);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                if (!availableSuggestions.length) {
                  return;
                }
                setIsOpen(true);
                setHighlightedIndex((current) =>
                  current < availableSuggestions.length - 1 ? current + 1 : 0,
                );
                return;
              }

              if (event.key === 'ArrowUp') {
                event.preventDefault();
                if (!availableSuggestions.length) {
                  return;
                }
                setIsOpen(true);
                setHighlightedIndex((current) =>
                  current > 0 ? current - 1 : availableSuggestions.length - 1,
                );
                return;
              }

              if (event.key === 'Escape') {
                closeSuggestions();
                return;
              }

              if (event.key === 'Enter') {
                event.preventDefault();
                handleAddFromAutocomplete();
              }
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'item-search-error' : 'item-search-examples'}
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls="item-search-suggestions"
            role="combobox"
          />

          {isOpen && query.trim() ? (
            <div
              id="item-search-suggestions"
              role="listbox"
              className="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-border/70 bg-white shadow-lg"
            >
              {isLoading ? (
                <div className="flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching...
                </div>
              ) : null}

              {!isLoading && availableSuggestions.length === 0 ? (
                <div className="px-3 py-2.5 text-sm text-muted-foreground">No matching products</div>
              ) : null}

              {!isLoading
                ? availableSuggestions.map((product, index) => (
                    <button
                      key={product.slug}
                      type="button"
                      role="option"
                      aria-selected={highlightedIndex === index}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      onClick={() => handleSelectSuggestion(product)}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm transition-colors',
                        highlightedIndex === index
                          ? 'bg-primary/10 text-foreground'
                          : 'hover:bg-muted/60',
                      )}
                    >
                      <span className="font-medium">{formatSlugDisplay(product.slug)}</span>
                      {product.category ? (
                        <span className="shrink-0 text-xs text-muted-foreground">{product.category}</span>
                      ) : null}
                    </button>
                  ))
                : null}
            </div>
          ) : null}
        </div>

        <Button type="button" onClick={handleAddFromAutocomplete} className="shrink-0">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add</span>
        </Button>
      </div>

      {exampleProducts.length > 0 ? (
        <div id="item-search-examples" className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-sm text-muted-foreground">Try:</span>
          {exampleProducts.map((product) => {
            const isSelected = hasCompareItem(items, product.slug);

            return (
              <button
                key={product.slug}
                type="button"
                onClick={() => handleExampleClick(product)}
                disabled={isSelected}
                className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-full"
              >
                <Badge
                  variant="outline"
                  className={cn(
                    'cursor-pointer px-3 py-1 text-sm font-normal transition-colors',
                    !isSelected &&
                      'hover:border-primary/40 hover:bg-primary/5 hover:text-primary',
                    isSelected && 'cursor-default opacity-50',
                  )}
                >
                  {product.displayName}
                </Badge>
              </button>
            );
          })}
        </div>
      ) : null}

      {error ? (
        <p id="item-search-error" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
