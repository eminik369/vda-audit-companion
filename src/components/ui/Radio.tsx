'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface RadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {}

/**
 * 14px circular radio with 8px inner accent dot when selected.
 */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { className, checked, disabled, ...props },
  ref,
) {
  return (
    <label
      className={cn(
        'relative inline-flex h-[14px] w-[14px] shrink-0 cursor-pointer items-center justify-center',
        'rounded-full border bg-bg-sunken',
        'transition-colors duration-cmd ease-cmd',
        checked ? 'border-accent' : 'border-border hover:border-border-strong',
        disabled && 'cursor-not-allowed opacity-60',
        className,
      )}
      data-state={checked ? 'checked' : 'unchecked'}
    >
      <input
        ref={ref}
        type="radio"
        checked={checked}
        disabled={disabled}
        className="peer absolute inset-0 h-full w-full cursor-inherit appearance-none opacity-0"
        {...props}
      />
      <span
        aria-hidden="true"
        className={cn(
          'block h-2 w-2 rounded-full bg-accent',
          'transition-opacity duration-cmd ease-cmd',
          checked ? 'opacity-100' : 'opacity-0',
        )}
      />
    </label>
  );
});
