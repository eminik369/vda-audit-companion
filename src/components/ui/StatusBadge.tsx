import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type StatusBadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: StatusBadgeTone;
  /** Status short label. */
  label: string;
  /** Hide the leading 6px dot. */
  hideDot?: boolean;
}

const toneMeta: Record<StatusBadgeTone, { dot: string; text: string; bg: string }> = {
  success: {
    dot: 'bg-status-success',
    text: 'text-[hsl(145_55%_62%)]',
    bg: 'bg-[hsl(145_55%_45%/0.15)]',
  },
  warning: {
    dot: 'bg-status-warning',
    text: 'text-[hsl(38_92%_62%)]',
    bg: 'bg-[hsl(38_92%_52%/0.15)]',
  },
  danger: {
    dot: 'bg-status-danger',
    text: 'text-[hsl(0_75%_68%)]',
    bg: 'bg-[hsl(0_75%_55%/0.15)]',
  },
  info: {
    dot: 'bg-status-info',
    text: 'text-[hsl(200_80%_68%)]',
    bg: 'bg-[hsl(200_80%_55%/0.15)]',
  },
  neutral: {
    dot: 'bg-fg-subtle',
    text: 'text-fg-muted',
    bg: 'bg-bg-sunken',
  },
};

/**
 * Status indicator — tiny tile with a 6px dot + short uppercase tracked label.
 * Never pill-shaped (sharp rounded-sm corners).
 */
export const StatusBadge = forwardRef<HTMLSpanElement, StatusBadgeProps>(
  function StatusBadge({ className, tone = 'neutral', label, hideDot = false, ...props }, ref) {
    const m = toneMeta[tone];
    return (
      <span
        ref={ref}
        role="status"
        className={cn(
          'inline-flex h-5 items-center gap-1.5 rounded-sm px-1.5 text-2xs font-semibold uppercase tracking-wider',
          m.text,
          m.bg,
          className,
        )}
        {...props}
      >
        {!hideDot ? (
          <span
            aria-hidden="true"
            className={cn('inline-block h-1.5 w-1.5 rounded-full', m.dot)}
          />
        ) : null}
        <span>{label}</span>
      </span>
    );
  },
);
