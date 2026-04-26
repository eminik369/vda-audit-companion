'use client';

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Use monospace font — suited for IDs, hashes, clause refs. */
  mono?: boolean;
  /** Shows invalid styling (red border). */
  invalid?: boolean;
  /** Content rendered inside the input's left addon slot. */
  leftAddon?: ReactNode;
  /** Content rendered inside the input's right addon slot. */
  rightAddon?: ReactNode;
  /** Size of the wrapper. Defaults to md (h-9). */
  inputSize?: 'sm' | 'md' | 'lg';
}

const sizeClasses: Record<NonNullable<InputProps['inputSize']>, string> = {
  sm: 'h-8 text-xs',
  md: 'h-9 text-sm',
  lg: 'h-10 text-sm',
};

/**
 * Themed input primitive. Hairline border, sharp corners, accent focus.
 * Supports optional leading/trailing inline addons (e.g. icon, unit, prefix).
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    mono = false,
    invalid = false,
    leftAddon,
    rightAddon,
    className,
    inputSize = 'md',
    disabled,
    type = 'text',
    ...props
  },
  ref,
) {
  return (
    <div
      data-invalid={invalid || undefined}
      className={cn(
        'group relative flex items-stretch rounded-sm border bg-bg-sunken',
        'transition-colors duration-cmd ease-cmd',
        invalid
          ? 'border-[hsl(0_75%_55%)]/70 focus-within:border-[hsl(0_75%_55%)] focus-within:shadow-[0_0_0_1px_hsl(0_75%_55%/0.2)]'
          : 'border-border focus-within:border-accent focus-within:shadow-[0_0_0_1px_hsl(24_95%_55%/0.2)]',
        disabled && 'cursor-not-allowed opacity-60',
        sizeClasses[inputSize],
        className,
      )}
    >
      {leftAddon ? (
        <span
          aria-hidden="true"
          className="pointer-events-none flex items-center pl-2 pr-1 text-fg-subtle [&>svg]:h-3.5 [&>svg]:w-3.5"
        >
          {leftAddon}
        </span>
      ) : null}
      <input
        ref={ref}
        type={type}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(
          'block w-full flex-1 bg-transparent px-2 py-0 text-fg-primary',
          'placeholder:text-fg-subtle',
          'focus:outline-none focus:ring-0',
          'border-0 outline-none',
          mono && 'font-mono tracking-tight',
          leftAddon && 'pl-1',
          rightAddon && 'pr-1',
        )}
        {...props}
      />
      {rightAddon ? (
        <span
          aria-hidden="true"
          className="flex items-center pl-1 pr-2 text-fg-subtle [&>svg]:h-3.5 [&>svg]:w-3.5"
        >
          {rightAddon}
        </span>
      ) : null}
    </div>
  );
});
