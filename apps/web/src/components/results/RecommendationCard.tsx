import { Trophy } from 'lucide-react';

import { formatInr } from '@/lib/mock-results';
import type { CompareResponse } from '@savekart/shared';
import { cn } from '@/lib/utils';

interface RecommendationCardProps {
  result: CompareResponse;
  className?: string;
}

export function RecommendationCard({ result, className }: RecommendationCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-green-600 via-green-500 to-emerald-600 p-6 text-white shadow-xl shadow-green-600/30 sm:p-8',
        className,
      )}
      aria-live="polite"
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-emerald-300/20 blur-2xl" />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-inner backdrop-blur-sm">
            <Trophy className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-widest text-white/80">
              SaveKart Recommendation
            </p>
            <p className="text-base font-medium text-white/90">Best Overall Value</p>
            <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">{result.winner}</p>
            <p className="text-lg font-semibold text-white/95">
              You save {formatInr(result.savings)} today
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-4 text-center backdrop-blur-sm sm:min-w-[160px]">
          <p className="text-xs font-medium uppercase tracking-wide text-white/70">Cart Total</p>
          <p className="mt-1 text-3xl font-bold">{formatInr(result.cartTotal)}</p>
        </div>
      </div>
    </div>
  );
}
