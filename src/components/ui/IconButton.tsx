'use client';

import { forwardRef, type ReactNode } from 'react';
import { Button, type ButtonProps } from './Button';

export interface IconButtonProps extends Omit<ButtonProps, 'leftIcon' | 'rightIcon' | 'variant'> {
  icon: ReactNode;
  variant?: Exclude<ButtonProps['variant'], 'icon'>;
  /** Required for accessibility since no text content is rendered. */
  'aria-label': string;
}

/**
 * Icon-only button. Keeps the Button primitive's focus, hover, and sizing
 * behavior while enforcing aria-label and square-tile geometry via the
 * Button `variant="icon"` rendering branch.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton({ icon, variant, className, ...props }, ref) {
    // Reuse Button with variant="icon" for geometry but allow visual variant override
    // by layering the visual variant's hover/background on top via className.
    return (
      <Button
        ref={ref}
        variant="icon"
        className={className}
        data-visual-variant={variant ?? 'ghost'}
        {...props}
      >
        {icon}
      </Button>
    );
  },
);
