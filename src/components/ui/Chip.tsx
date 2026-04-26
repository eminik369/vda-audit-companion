import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type ChipVariant =
  | 'neutral'
  | 'accent'
  | 'status-success'
  | 'status-warning'
  | 'status-danger'
  | 'status-info';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  /** Tighter h-5 geometry instead of the default h-6. */
  compact?: boolean;
  /** Show a 6px colored dot on the left. */
  dot?: boolean;
  /** Optional leading icon element rendered before the label. */
  leftIcon?: ReactNode;
}

const variantClasses: Record<ChipVariant, { dot: string; surface: string }> = {
  neutral: {
    dot: 'bg-fg-subtle',
    surface: 'bg-bg-sunken text-fg-muted border-border',
  },
  accent: {
    dot: 'bg-accent',
    surface: 'bg-accent/10 text-accent border-accent/30',
  },
  'status-success': {
    dot: 'bg-status-success',
    surface: 'bg-[hsl(145_55%_45%/0.12)] text-[hsl(145_55%_60%)] border-[hsl(145_55%_45%/0.35)]',
  },
  'status-warning': {
    dot: 'bg-status-warning',
    surface: 'bg-[hsl(38_92%_52%/0.12)] text-[hsl(38_92%_60%)] border-[hsl(38_92%_52%/0.35)]',
  },
  'status-danger': {
    dot: 'bg-status-danger',
    surface: 'bg-[hsl(0_75%_55%/0.12)] text-[hsl(0_75%_65%)] border-[hsl(0_75%_55%/0.35)]',
  },
  'status-info': {
    dot: 'bg-status-info',
    surface: 'bg-[hsl(200_80%_55%/0.12)] text-[hsl(200_80%_65%)] border-[hsl(200_80%_55%/0.35)]',
  },
};

/**
 * Small label badge. Sharp corners, subtle tinted surface, hairline border.
 * No pill shape: the design language prefers sharp tiles.
 */
export const Chip = forwardRef<HTMLSpanElement, ChipProps>(function Chip(
  { className, variant = 'neutral', compact = false, dot = false, leftIcon, children, ...props },
  ref,
) {
  const v = variantClasses[variant];
  return (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border px-1.5 text-xs font-medium',
        compact ? 'h-5' : 'h-6',
        v.surface,
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={cn('inline-block h-1.5 w-1.5 rounded-full', v.dot)}
        />
      ) : null}
      {leftIcon ? (
        <span aria-hidden="true" className="inline-flex h-3 w-3 items-center justify-center">
          {leftIcon}
        </span>
      ) : null}
      {children}
    </span>
  );
});
