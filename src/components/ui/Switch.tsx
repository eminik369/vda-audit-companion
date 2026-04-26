'use client';

import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface SwitchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {}

/**
 * 28×16 toggle switch. Orange track when `checked`, elevated when off.
 * The thumb is a 12px square (sharp corners) that translates on state change.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { className, checked, disabled, ...props },
  ref,
) {
  return (
    <label
      className={cn(
        'relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-sm border',
        'transition-colors duration-cmd ease-cmd',
        checked ? 'border-accent bg-accent/80' : 'border-border bg-bg-elevated',
        disabled && 'cursor-not-allowed opacity-60',
        className,
      )}
      data-state={checked ? 'checked' : 'unchecked'}
    >
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        aria-checked={checked}
        className="peer absolute inset-0 h-full w-full cursor-inherit appearance-none opacity-0"
        {...props}
      />
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute top-1/2 block h-3 w-3 -translate-y-1/2 rounded-sm',
          'transition-transform duration-cmd ease-cmd',
          checked ? 'translate-x-[14px] bg-[hsl(220_13%_7%)]' : 'translate-x-[2px] bg-fg-muted',
        )}
      />
    </label>
  );
});
