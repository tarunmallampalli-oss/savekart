import { Check } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import type { CompareItem } from '@/lib/compare-items';
import { cn } from '@/lib/utils';

interface SelectedItemsSummaryProps {
  items: CompareItem[];
  className?: string;
}

export function SelectedItemsSummary({ items, className }: SelectedItemsSummaryProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <h3 className="text-base font-semibold text-foreground">
        Compared Items ({items.length})
      </h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <Badge
            key={item.slug}
            variant="outline"
            className="gap-1.5 rounded-full border-primary/25 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
            {item.displayName}
          </Badge>
        ))}
      </div>
    </div>
  );
}
