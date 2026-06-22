import { Clock, Truck, Zap } from 'lucide-react';

import { formatInr } from '@/lib/mock-results';
import type { PlatformSummary } from '@savekart/shared';
import { cn } from '@/lib/utils';

interface PlatformCardProps {
  platform: PlatformSummary;
  isFastest?: boolean;
  className?: string;
}

export function PlatformCard({ platform, isFastest, className }: PlatformCardProps) {
  const isWinner = platform.isWinner;

  return (
    <div
      className={cn(
        'relative rounded-2xl border transition-all duration-200',
        isWinner
          ? 'border-primary/40 bg-gradient-to-b from-green-50 to-white p-6 shadow-xl shadow-green-600/15 ring-2 ring-primary/15 lg:p-7'
          : 'border-border/60 bg-white p-5 opacity-95 shadow-sm hover:shadow-md',
        className,
      )}
    >
      {isWinner ? (
        <span className="absolute -top-3 left-4 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-md">
          Best Price
        </span>
      ) : null}
      {isFastest && !isWinner ? (
        <span className="absolute -top-3 right-4 flex items-center gap-1 rounded-full bg-secondary px-3 py-0.5 text-xs font-semibold text-white">
          <Zap className="h-3 w-3" />
          Fastest
        </span>
      ) : null}

      <p
        className={cn(
          'font-bold text-foreground',
          isWinner ? 'mt-2 text-xl' : 'mt-1 text-lg',
        )}
      >
        {platform.name}
      </p>
      <p
        className={cn(
          'mt-2 font-extrabold tracking-tight',
          isWinner ? 'text-4xl text-primary' : 'text-3xl text-foreground',
        )}
      >
        {formatInr(platform.total)}
      </p>

      <div
        className={cn(
          'mt-4 space-y-2.5 text-sm',
          isWinner ? 'text-foreground/80' : 'text-muted-foreground',
        )}
      >
        <p className="flex items-center gap-2">
          <Clock className={cn('h-4 w-4', isWinner ? 'text-primary' : 'text-muted-foreground')} />
          Delivery: {platform.deliveryEtaMinutes} mins
        </p>
        <p className="flex items-center gap-2">
          <Truck className={cn('h-4 w-4', isWinner ? 'text-primary' : 'text-muted-foreground')} />
          Delivery Fee: {formatInr(platform.deliveryFee)}
        </p>
      </div>
    </div>
  );
}
