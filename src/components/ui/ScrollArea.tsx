import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'vertical' | 'horizontal' | 'both';
  /** Optional `max-height` — useful when the parent is flex/stretch. */
  maxH?: string;
}

/**
 * Thin wrapper that enables overflow scrolling with the project's global
 * thin-scrollbar style (defined in globals.css). Purely for semantic clarity.
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  function ScrollArea(
    { className, orientation = 'vertical', maxH, style, ...props },
    ref,
  ) {
    const overflow =
      orientation === 'horizontal'
        ? 'overflow-x-auto overflow-y-hidden'
        : orientation === 'both'
          ? 'overflow-auto'
          : 'overflow-y-auto overflow-x-hidden';
    return (
      <div
        ref={ref}
        className={cn('min-h-0 min-w-0', overflow, className)}
        style={{ maxHeight: maxH, ...style }}
        {...props}
      />
    );
  },
);
