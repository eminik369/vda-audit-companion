'use client';

import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  mono?: boolean;
  invalid?: boolean;
}

/**
 * Multiline input. Matches Input's hairline/accent focus treatment.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { mono = false, invalid = false, className, disabled, rows = 4, ...props },
    ref,
  ) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(
          'block w-full rounded-sm border bg-bg-sunken px-2 py-1.5 text-sm',
          'text-fg-primary placeholder:text-fg-subtle',
          'transition-colors duration-cmd ease-cmd',
          'focus:outline-none',
          invalid
            ? 'border-[hsl(0_75%_55%)]/70 focus:border-[hsl(0_75%_55%)] focus:shadow-[0_0_0_1px_hsl(0_75%_55%/0.2)]'
            : 'border-border focus:border-accent focus:shadow-[0_0_0_1px_hsl(24_95%_55%/0.2)]',
          disabled && 'cursor-not-allowed opacity-60',
          mono && 'font-mono tracking-tight',
          'resize-y',
          className,
        )}
        {...props}
      />
    );
  },
);
