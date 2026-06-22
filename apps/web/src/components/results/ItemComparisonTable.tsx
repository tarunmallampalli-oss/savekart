import { Check } from 'lucide-react';

import type { CompareResponse, Platform } from '@savekart/shared';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatInr } from '@/lib/mock-results';
import { cn } from '@/lib/utils';

const PLATFORM_COLUMNS: Platform[] = ['Zepto', 'Instamart', 'Blinkit'];

interface ItemComparisonTableProps {
  result: CompareResponse;
  className?: string;
}

function PriceCell({
  amount,
  isCheapest,
}: {
  amount: number;
  isCheapest: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center gap-1.5 font-medium',
        isCheapest && 'rounded-md bg-primary/10 px-2 py-1 font-bold text-primary',
      )}
    >
      {isCheapest ? <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={3} /> : null}
      {formatInr(amount)}
    </span>
  );
}

export function ItemComparisonTable({ result, className }: ItemComparisonTableProps) {
  return (
    <div className={cn('saas-card overflow-hidden border-border/50', className)}>
      <div className="border-b border-border/60 px-6 py-5">
        <h2 className="text-lg font-semibold text-foreground">Item-wise Comparison</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Cheapest price highlighted in green
        </p>
      </div>

      <div className="max-h-[480px] overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-white shadow-sm">
            <TableRow className="border-b border-border/80 bg-muted/40 hover:bg-muted/40">
              <TableHead className="bg-muted/40">Item</TableHead>
              {PLATFORM_COLUMNS.map((platform) => (
                <TableHead key={platform} className="bg-muted/40 text-center">
                  {platform}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {result.items.map((item, index) => (
              <TableRow
                key={item.slug}
                className={cn(
                  'transition-colors hover:bg-primary/5',
                  index % 2 === 0 ? 'bg-white' : 'bg-muted/20',
                )}
              >
                <TableCell className="py-4 font-medium">{item.name}</TableCell>
                {PLATFORM_COLUMNS.map((platform) => (
                  <TableCell key={platform} className="py-4 text-center">
                    <PriceCell
                      amount={item.prices[platform]}
                      isCheapest={item.cheapestPlatform === platform}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
            <TableRow className="border-t-2 border-primary/20 bg-green-50/50 font-semibold hover:bg-green-50/50">
              <TableCell className="py-4">Cart Total (incl. delivery)</TableCell>
              {PLATFORM_COLUMNS.map((platform) => {
                const summary = result.platforms.find((p) => p.name === platform);
                return (
                  <TableCell key={platform} className="py-4 text-center">
                    <span
                      className={cn(
                        'text-base',
                        summary?.isWinner ? 'font-bold text-primary' : 'text-foreground',
                      )}
                    >
                      {summary ? formatInr(summary.total) : '—'}
                    </span>
                  </TableCell>
                );
              })}
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
