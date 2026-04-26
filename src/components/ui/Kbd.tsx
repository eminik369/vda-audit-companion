import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

/**
 * Inline keyboard chip — small mono tile used in the command palette and the
 * header search trigger. Sharp corners, 1px border, no glassy effects.
 */
export function Kbd({ children, className, ...props }: KbdProps) {
  return (
    <kbd
      {...props}
      className={cn(
        'inline-flex h-4 min-w-4 items-center justify-center rounded-sm',
        'border border-border-strong bg-bg-sunken px-1',
        'font-mono text-2xs uppercase leading-none tracking-wider text-fg-muted',
        'tabular-nums',
        className,
      )}
    >
      {children}
    </kbd>
  );
}
