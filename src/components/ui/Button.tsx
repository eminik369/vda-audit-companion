'use client';

import { Loader2 } from 'lucide-react';
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ElementType,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'destructive'
  | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'prefix'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  /** Optional element / component override; defaults to <button>. */
  as?: ElementType;
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-2.5 text-xs gap-1.5',
  md: 'h-9 px-3 text-sm gap-2',
  lg: 'h-10 px-4 text-sm gap-2',
};

const iconOnlySizes: Record<ButtonSize, string> = {
  sm: 'h-8 w-8 p-0',
  md: 'h-9 w-9 p-0',
  lg: 'h-10 w-10 p-0',
};

const variantClasses: Record<ButtonVariant, string> = {
  primary: cn(
    'bg-accent text-[hsl(220_13%_7%)] border border-accent',
    'hover:bg-accent-glow hover:border-accent-glow',
    'disabled:bg-accent/40 disabled:border-accent/40 disabled:text-[hsl(220_13%_7%)]/60',
  ),
  secondary: cn(
    'bg-bg-elevated text-fg-primary border border-border',
    'hover:bg-bg-hover hover:border-border-strong',
  ),
  ghost: cn(
    'bg-transparent text-fg-muted border border-transparent',
    'hover:bg-bg-hover hover:text-fg-primary',
  ),
  destructive: cn(
    'bg-[hsl(0_75%_55%)] text-[hsl(220_10%_98%)] border border-[hsl(0_75%_55%)]',
    'hover:bg-[hsl(0_75%_62%)] hover:border-[hsl(0_75%_62%)]',
  ),
  icon: cn(
    'bg-transparent text-fg-muted border border-transparent',
    'hover:bg-bg-hover hover:text-fg-primary',
  ),
};

/**
 * Primary button primitive. Sharp corners, no lift/scale on hover,
 * background+border-only hover transitions, orange focus ring.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'secondary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      as,
      className,
      children,
      disabled,
      type,
      ...props
    },
    ref,
  ) {
    const Comp = (as ?? 'button') as ElementType;
    const isIcon = variant === 'icon';
    return (
      <Comp
        ref={ref}
        type={as ? undefined : (type ?? 'button')}
        aria-busy={loading || undefined}
        data-variant={variant}
        data-size={size}
        disabled={disabled || loading}
        className={cn(
          'relative inline-flex select-none items-center justify-center whitespace-nowrap',
          'rounded-sm font-medium tracking-tight',
          'transition-colors duration-cmd ease-cmd',
          'focus-visible:outline-none',
          'disabled:cursor-not-allowed disabled:opacity-60',
          isIcon ? iconOnlySizes[size] : sizeClasses[size],
          variantClasses[variant],
          className,
        )}
        {...props}
      >
        {loading ? (
          <Loader2
            aria-hidden="true"
            className="h-3.5 w-3.5 animate-spin"
          />
        ) : (
          leftIcon && (
            <span
              aria-hidden="true"
              className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center"
            >
              {leftIcon}
            </span>
          )
        )}
        {!isIcon && children ? <span className="truncate">{children}</span> : isIcon ? children : null}
        {!loading && rightIcon ? (
          <span
            aria-hidden="true"
            className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center"
          >
            {rightIcon}
          </span>
        ) : null}
      </Comp>
    );
  },
);
