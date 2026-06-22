'use client';

import { ArrowUpRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PrimaryCTAProps {
  platform: string;
  className?: string;
}

export function PrimaryCTA({ platform, className }: PrimaryCTAProps) {
  return (
    <Button
      type="button"
      size="lg"
      onClick={() => {
        // Placeholder — future deep-link to platform
      }}
      className={cn(
        'h-14 w-full rounded-xl border-0 text-base font-bold text-white shadow-lg shadow-green-600/30 sm:w-auto sm:min-w-[240px]',
        'bg-gradient-to-r from-green-600 via-green-500 to-emerald-500',
        'hover:from-green-700 hover:via-green-600 hover:to-emerald-600 hover:shadow-xl hover:shadow-green-600/40',
        className,
      )}
    >
      View on {platform}
      <ArrowUpRight className="h-5 w-5" />
    </Button>
  );
}
