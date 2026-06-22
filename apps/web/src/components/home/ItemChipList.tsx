'use client';

import { X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { CompareItem } from '@/lib/compare-items';
import { cn } from '@/lib/utils';

interface ItemChipListProps {
  items: CompareItem[];
  onRemoveItem: (slug: string) => void;
  className?: string;
}

export function ItemChipList({ items, onRemoveItem, className }: ItemChipListProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-sm font-medium text-foreground">Selected Items ({items.length})</p>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No items selected yet. Add items above or pick from popular searches.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2" aria-label="Selected grocery items">
          {items.map((item) => (
            <li key={item.slug}>
              <Badge
                variant="secondary"
                className="gap-1 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/15"
              >
                {item.displayName}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 rounded-full p-0 text-primary hover:bg-primary/20 hover:text-primary"
                  onClick={() => onRemoveItem(item.slug)}
                  aria-label={`Remove ${item.displayName}`}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
