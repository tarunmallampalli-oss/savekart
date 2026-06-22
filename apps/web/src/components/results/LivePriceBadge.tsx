'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

interface LivePriceBadgeProps {
  pricesVerifiedAt?: string;
  className?: string;
}

function formatVerifiedTime(isoTimestamp: string): string {
  return new Date(isoTimestamp).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function LivePriceBadge({ pricesVerifiedAt, className }: LivePriceBadgeProps) {
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    if (pricesVerifiedAt) {
      setUpdatedAt(formatVerifiedTime(pricesVerifiedAt));
      return;
    }

    setUpdatedAt(
      new Date().toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    );
  }, [pricesVerifiedAt]);

  return (
    <p className={cn('flex flex-wrap items-center gap-2 text-sm text-muted-foreground', className)}>
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-40" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
      </span>
      Prices verified just now
      {updatedAt ? (
        <>
          <span className="text-muted-foreground/60">·</span>
          <span>Last updated: {updatedAt}</span>
        </>
      ) : null}
    </p>
  );
}
