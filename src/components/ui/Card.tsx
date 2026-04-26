import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Render the L-shaped accent tick corners (uses `.tick-corners` utility). */
  marked?: boolean;
  /** Disable hover treatment (border-strong + subtle shadow). */
  staticCard?: boolean;
}

/**
 * Base dark-surface card: elevated bg, hairline border, sharp 6px corners.
 * On hover, border strengthens and an 8px offset drop shadow appears.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, marked = false, staticCard = false, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-lg border border-border bg-bg-elevated',
        'transition-colors duration-cmd ease-cmd',
        !staticCard &&
          'hover:border-border-strong hover:shadow-[0_2px_8px_0_hsl(220_14%_5%/0.6)]',
        marked && 'tick-corners',
        className,
      )}
      {...props}
    />
  );
});

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardHeader({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col gap-1 border-b border-border-subtle px-4 py-3',
          className,
        )}
        {...props}
      />
    );
  },
);

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  function CardTitle({ className, ...props }, ref) {
    return (
      <h3
        ref={ref}
        className={cn(
          'font-display text-md font-medium tracking-tight text-fg-primary',
          className,
        )}
        {...props}
      />
    );
  },
);

export const CardDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(function CardDescription({ className, ...props }, ref) {
  return (
    <p
      ref={ref}
      className={cn('text-xs text-fg-muted', className)}
      {...props}
    />
  );
});

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardContent({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn('px-4 py-3', className)}
        {...props}
      />
    );
  },
);

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardFooter({ className, ...props }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center justify-between gap-2 border-t border-border-subtle px-4 py-2',
          className,
        )}
        {...props}
      />
    );
  },
);
