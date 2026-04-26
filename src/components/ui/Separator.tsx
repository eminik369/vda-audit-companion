import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  /** Use the subtler `border-subtle` tone. */
  subtle?: boolean;
}

/**
 * Hairline 1px divider. Horizontal by default; vertical when orientation="vertical".
 */
export const Separator = forwardRef<HTMLDivElement, SeparatorProps>(
  function Separator(
    { orientation = 'horizontal', subtle = false, className, ...props },
    ref,
  ) {
    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation={orientation}
        className={cn(
          orientation === 'horizontal'
            ? 'h-px w-full'
            : 'h-full w-px self-stretch',
          subtle ? 'bg-border-subtle' : 'bg-border',
          className,
        )}
        {...props}
      />
    );
  },
);
