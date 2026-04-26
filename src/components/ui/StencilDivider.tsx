import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface StencilDividerProps extends HTMLAttributes<HTMLDivElement> {
  /** Centered label, rendered uppercase via the utility class. */
  label: string;
}

/**
 * Divider with a centered mono-uppercase label on each side
 * (uses the global `.divider-stencil` utility).
 */
export const StencilDivider = forwardRef<HTMLDivElement, StencilDividerProps>(
  function StencilDivider({ className, label, ...props }, ref) {
    return (
      <div
        ref={ref}
        role="separator"
        aria-label={label}
        className={cn('divider-stencil', className)}
        {...props}
      >
        <span>{label}</span>
      </div>
    );
  },
);
