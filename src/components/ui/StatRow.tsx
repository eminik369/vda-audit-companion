import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface StatRowProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  value: ReactNode;
  /** Monospace value (IDs, timestamps, numbers). */
  mono?: boolean;
  /** Dense row inside drawers (h-7 + smaller text). */
  compact?: boolean;
  /** Override label width / flex ratio. */
  labelWidth?: string;
}

/**
 * Inline label/value pair. Used heavily in drawers and detail panes.
 */
export const StatRow = forwardRef<HTMLDivElement, StatRowProps>(function StatRow(
  { className, label, value, mono = false, compact = false, labelWidth, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'flex items-center justify-between gap-3',
        compact ? 'h-7 text-xs' : 'h-8 text-sm',
        className,
      )}
      {...props}
    >
      <span
        style={{ width: labelWidth }}
        className="label-caps truncate text-fg-subtle"
      >
        {label}
      </span>
      <span
        className={cn(
          'min-w-0 truncate text-fg-primary',
          mono && 'font-mono tabular-nums',
        )}
      >
        {value}
      </span>
    </div>
  );
});
