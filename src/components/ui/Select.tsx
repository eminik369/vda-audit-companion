'use client';

import { ChevronDown } from 'lucide-react';
import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  mono?: boolean;
  invalid?: boolean;
  selectSize?: 'sm' | 'md' | 'lg';
}

const sizeClasses: Record<NonNullable<SelectProps['selectSize']>, string> = {
  sm: 'h-8 text-xs pr-7',
  md: 'h-9 text-sm pr-8',
  lg: 'h-10 text-sm pr-8',
};

/**
 * Styled native <select> with a Lucide chevron overlay. Sharp corners,
 * dark background, focus ring consistent with Input.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    mono = false,
    invalid = false,
    selectSize = 'md',
    className,
    disabled,
    children,
    ...props
  },
  ref,
) {
  return (
    <div
      className={cn(
        'relative inline-flex w-full items-center rounded-sm border bg-bg-sunken',
        'transition-colors duration-cmd ease-cmd',
        invalid
          ? 'border-[hsl(0_75%_55%)]/70 focus-within:border-[hsl(0_75%_55%)] focus-within:shadow-[0_0_0_1px_hsl(0_75%_55%/0.2)]'
          : 'border-border focus-within:border-accent focus-within:shadow-[0_0_0_1px_hsl(24_95%_55%/0.2)]',
        disabled && 'cursor-not-allowed opacity-60',
      )}
    >
      <select
        ref={ref}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(
          'block w-full appearance-none rounded-sm bg-transparent pl-2 text-fg-primary',
          'focus:outline-none focus:ring-0',
          'border-0 outline-none',
          mono && 'font-mono',
          sizeClasses[selectSize],
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-subtle"
      />
    </div>
  );
});
