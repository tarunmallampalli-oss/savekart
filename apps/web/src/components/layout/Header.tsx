import Link from 'next/link';
import { MapPin } from 'lucide-react';

import { SaveKartIcon } from '@/components/layout/SaveKartIcon';
import { cn } from '@/lib/utils';

interface HeaderProps {
  pincode?: string;
  className?: string;
}

export function Header({ pincode, className }: HeaderProps) {
  return (
    <header className={cn('border-b border-border/50 bg-white/80 backdrop-blur-md', className)}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <SaveKartIcon className="h-9 w-9 sm:h-10 sm:w-10" />

          <div className="flex min-w-0 flex-col justify-center gap-0.5">
            <span className="text-lg font-bold leading-none tracking-tight sm:text-xl">
              <span className="text-primary">Save</span>
              <span className="text-secondary">Kart</span>
            </span>
            <span className="truncate text-[0.65rem] leading-tight text-muted-foreground sm:text-xs">
              One Search. Every Store. Best Price.
            </span>
          </div>
        </Link>

        <nav className="flex shrink-0 items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Home
          </Link>
          {pincode ? (
            <div className="hidden items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-foreground md:flex">
              <MapPin className="h-4 w-4 text-primary" />
              <span>{pincode}</span>
            </div>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
