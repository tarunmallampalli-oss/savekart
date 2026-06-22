import { cn } from '@/lib/utils';

interface SaveKartIconProps {
  className?: string;
}

export function SaveKartIcon({ className }: SaveKartIconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-hidden
    >
      <rect width="40" height="40" rx="10" className="fill-primary/10" />
      <path
        d="M10 14h3l2.2 11.2a1.5 1.5 0 0 0 1.5 1.2h9.6a1.5 1.5 0 0 0 1.45-1.1L29 17H14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-primary"
      />
      <circle cx="17" cy="30" r="1.5" className="fill-primary" />
      <circle cx="25" cy="30" r="1.5" className="fill-primary" />
      <circle cx="27" cy="13" r="6" stroke="currentColor" strokeWidth="2" className="text-muted-foreground" />
      <path
        d="M31 17l3 3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="text-muted-foreground"
      />
      <text
        x="27"
        y="15.5"
        textAnchor="middle"
        fontSize="7"
        fontWeight="700"
        className="fill-secondary"
      >
        ₹
      </text>
    </svg>
  );
}
