import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Optional bottom-aligned action slot (e.g. a Button). */
  action?: ReactNode;
  /** When true, use a denser padded layout (compact in small panels). */
  compact?: boolean;
}

/**
 * Empty state placeholder. Centered icon + title + description + optional action.
 * Uses hairline-subtle text tones so it disappears into the canvas.
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState(
    { className, icon, title, description, action, compact = false, ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        role="status"
        className={cn(
          'flex flex-col items-center justify-center gap-2 text-center',
          compact ? 'px-4 py-8' : 'px-6 py-12',
          className,
        )}
        {...props}
      >
        {icon ? (
          <div
            aria-hidden="true"
            className={cn(
              'mb-1 flex items-center justify-center rounded-sm border border-border-subtle bg-bg-sunken text-fg-subtle',
              compact ? 'h-8 w-8 [&>svg]:h-4 [&>svg]:w-4' : 'h-12 w-12 [&>svg]:h-5 [&>svg]:w-5',
            )}
          >
            {icon}
          </div>
        ) : null}
        <div className="font-display text-md font-medium text-fg-primary">{title}</div>
        {description ? (
          <p className="max-w-xs text-xs text-fg-muted">{description}</p>
        ) : null}
        {action ? <div className="mt-2">{action}</div> : null}
      </div>
    );
  },
);
