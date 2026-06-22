'use client';

import { cn } from '@/lib/utils';

interface MockFallbackNoticeProps {
  className?: string;
}

export function MockFallbackNotice({ className }: MockFallbackNoticeProps) {
  return (
    <p
      className={cn(
        'rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900',
        className,
      )}
      role="status"
    >
      Live data unavailable. Showing estimated demo prices.
    </p>
  );
}
