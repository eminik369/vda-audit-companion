import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  /** When true, enables vertical scrolling (min-h-0 + overflow-y-auto). */
  scroll?: boolean;
}

/**
 * Unstyled grouping container. Utility wrapper to share scroll + min-h-0
 * behavior across large page sections without committing to any visual style.
 */
export const Panel = forwardRef<HTMLDivElement, PanelProps>(function Panel(
  { className, scroll = false, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'flex flex-col',
        scroll && 'min-h-0 flex-1 overflow-y-auto',
        className,
      )}
      {...props}
    />
  );
});
