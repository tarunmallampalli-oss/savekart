import { Check } from 'lucide-react';

import type { CompareResponse } from '@savekart/shared';
import { cn } from '@/lib/utils';

interface SavingsInsightProps {
  result: CompareResponse;
  className?: string;
}

export function SavingsInsight({ result, className }: SavingsInsightProps) {
  const winner = result.platforms.find((p) => p.isWinner);
  const cheapestItemCount = result.items.filter(
    (item) => item.cheapestPlatform === result.winner,
  ).length;

  const insights = [
    'Lowest cart total',
    'Competitive delivery time',
    `Lowest item prices on ${cheapestItemCount} of ${result.items.length} products`,
  ];

  return (
    <div
      className={cn(
        'saas-card border border-primary/10 bg-gradient-to-br from-white to-green-50/40 p-6',
        className,
      )}
    >
      <h3 className="text-lg font-semibold text-foreground">
        Why SaveKart recommends {result.winner}
      </h3>
      <ul className="mt-4 space-y-3">
        {insights.map((insight) => (
          <li key={insight} className="flex items-start gap-3 text-sm text-muted-foreground">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Check className="h-3 w-3 text-primary" strokeWidth={3} />
            </span>
            <span>
              {insight === 'Competitive delivery time' && winner ? (
                <>
                  Competitive delivery time{' '}
                  <span className="font-medium text-foreground">
                    ({winner.deliveryEtaMinutes} mins)
                  </span>
                </>
              ) : (
                insight
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
