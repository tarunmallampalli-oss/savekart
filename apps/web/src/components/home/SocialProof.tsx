import { Check, Sparkles } from 'lucide-react';

import { cn } from '@/lib/utils';

const PROOF_POINTS = [
  'Compare prices across 3 platforms',
  'Save up to ₹500/month on groceries',
  'Live price comparison in seconds',
] as const;

interface SocialProofProps {
  className?: string;
}

export function SocialProof({ className }: SocialProofProps) {
  return (
    <div className={cn('mt-6 space-y-4', className)}>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Sparkles className="h-4 w-4 text-secondary" />
        Trusted by smart shoppers in Hyderabad
      </p>

      <ul className="space-y-2.5">
        {PROOF_POINTS.map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Check className="h-3 w-3 text-primary" strokeWidth={3} />
            </span>
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
