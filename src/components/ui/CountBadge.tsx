import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface CountBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Numeric value displayed inside the tile. */
  value: number | string;
  /** Maximum threshold — values above render as `${max}+`. Default: 999. */
  max?: number;
  /** Compact variant (h-4). Default: true. */
  compact?: boolean;
}

/**
 * Small square tile for numeric counters (e.g. sidebar item badges).
 * Sharp corners, mono font, tabular nums, hairline border.
 */
export const CountBadge = forwardRef<HTMLSpanElement, CountBadgeProps>(
  function CountBadge(
    { className, value, max = 999, compact = true, ...props },
    ref,
  ) {
    const display =
      typeof value === 'number' && value > max ? `${max}+` : String(value);
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-sm border border-border bg-bg-sunken px-1 font-mono tabular-nums text-2xs text-fg-muted',
          compact ? 'h-4 min-w-4' : 'h-5 min-w-5',
          className,
        )}
        {...props}
      >
        {display}
      </span>
    );
  },
);
