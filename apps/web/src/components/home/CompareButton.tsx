'use client';

import { Loader2, ShoppingCart, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CompareButtonProps {
  itemCount: number;
  disabled?: boolean;
  isLoading?: boolean;
  onClick: () => void;
  className?: string;
}

function getCompareLabel(itemCount: number): string {
  if (itemCount === 0) {
    return 'Select Items to Compare';
  }

  return itemCount === 1 ? 'Compare 1 Item' : `Compare ${itemCount} Items`;
}

export function CompareButton({
  itemCount,
  disabled,
  isLoading,
  onClick,
  className,
}: CompareButtonProps) {
  const label = getCompareLabel(itemCount);
  const isEmpty = itemCount === 0;

  return (
    <Button
      type="button"
      size="lg"
      disabled={disabled || isLoading}
      onClick={onClick}
      className={cn(
        'h-16 w-full rounded-xl border-0 text-lg font-bold text-white shadow-lg shadow-green-600/30',
        'bg-gradient-to-r from-green-600 via-green-500 to-emerald-500',
        'transition-all duration-200 hover:from-green-700 hover:via-green-600 hover:to-emerald-600 hover:shadow-xl hover:shadow-green-600/40',
        'disabled:from-muted disabled:via-muted disabled:to-muted disabled:text-muted-foreground disabled:shadow-none',
        className,
      )}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-6 w-6 animate-spin" />
          Comparing...
        </>
      ) : (
        <>
          <ShoppingCart className="h-6 w-6" />
          {label}
          {!isEmpty ? <Sparkles className="h-4 w-4 opacity-80" /> : null}
        </>
      )}
    </Button>
  );
}
