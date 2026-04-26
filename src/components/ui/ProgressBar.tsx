import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** 0..1 progress. When omitted, renders indeterminate (animated). */
  value?: number;
  /** Optional overridden color (fallback is accent). */
  color?: string;
  /** Track height (defaults to 2px). */
  thin?: boolean;
}

/**
 * Thin orange progress bar. Determinate when `value` is provided (0..1),
 * otherwise renders an animated sliding bar using `animate-progressBar`.
 */
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
  function ProgressBar(
    { className, value, color, thin = true, ...props },
    ref,
  ) {
    const determinate = typeof value === 'number';
    const clamped = determinate ? Math.max(0, Math.min(1, value as number)) : 0;
    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={determinate ? clamped : undefined}
        className={cn(
          'relative w-full overflow-hidden rounded-sm bg-bg-sunken',
          thin ? 'h-0.5' : 'h-1',
          className,
        )}
        {...props}
      >
        {determinate ? (
          <div
            className="h-full"
            style={{
              width: `${(clamped * 100).toFixed(2)}%`,
              backgroundColor: color ?? 'hsl(24 95% 55%)',
              transition: 'width 200ms cubic-bezier(0.2, 0, 0, 1)',
            }}
          />
        ) : (
          <div
            className="animate-progressBar absolute inset-y-0 w-1/3"
            style={{ backgroundColor: color ?? 'hsl(24 95% 55%)' }}
          />
        )}
      </div>
    );
  },
);
