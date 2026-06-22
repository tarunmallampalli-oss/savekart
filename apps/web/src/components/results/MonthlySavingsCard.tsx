import { cn } from '@/lib/utils';
import { formatInr } from '@/lib/mock-results';

interface MonthlySavingsCardProps {
  weeklySavings: number;
  className?: string;
}

export function MonthlySavingsCard({ weeklySavings, className }: MonthlySavingsCardProps) {
  const monthlySavings = weeklySavings * 4;

  return (
    <div
      className={cn(
        'saas-card flex flex-col items-center justify-center border border-primary/10 bg-gradient-to-b from-green-50/80 to-white px-6 py-8 text-center',
        className,
      )}
    >
      <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
        Estimated Monthly Savings
      </p>
      <p className="mt-3 bg-gradient-to-r from-green-600 to-secondary bg-clip-text text-5xl font-extrabold tracking-tight text-transparent sm:text-6xl">
        {formatInr(monthlySavings)}
      </p>
      <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
        Based on similar weekly grocery purchases.
      </p>
    </div>
  );
}
