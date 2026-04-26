'use client';

import { Check, Minus } from 'lucide-react';
import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  indeterminate?: boolean;
}

/**
 * 14px square checkbox with sharp (2px) corners and accent check.
 * Wraps a visually hidden native input so browser semantics + forms remain intact.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { className, indeterminate = false, checked, disabled, ...props },
    ref,
  ) {
    const state = indeterminate ? 'indeterminate' : checked ? 'checked' : 'unchecked';
    return (
      <label
        className={cn(
          'relative inline-flex h-[14px] w-[14px] shrink-0 cursor-pointer items-center justify-center',
          'rounded-sm border bg-bg-sunken',
          'transition-colors duration-cmd ease-cmd',
          state !== 'unchecked' ? 'border-accent bg-accent/15' : 'border-border hover:border-border-strong',
          disabled && 'cursor-not-allowed opacity-60',
          className,
        )}
        data-state={state}
      >
        <input
          ref={ref}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          aria-checked={indeterminate ? 'mixed' : checked}
          className="peer absolute inset-0 h-full w-full cursor-inherit appearance-none opacity-0"
          {...props}
        />
        {indeterminate ? (
          <Minus
            aria-hidden="true"
            strokeWidth={3}
            className="h-2.5 w-2.5 text-accent"
          />
        ) : (
          <Check
            aria-hidden="true"
            strokeWidth={3}
            className={cn(
              'h-2.5 w-2.5 text-accent',
              checked ? 'opacity-100' : 'opacity-0',
            )}
          />
        )}
      </label>
    );
  },
);
