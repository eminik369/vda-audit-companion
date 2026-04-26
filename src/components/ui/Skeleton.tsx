import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Preset skeleton geometry. Defaults to "line". */
  variant?: 'line' | 'row' | 'avatar' | 'block';
  /** Hint width for lines. Accepts tailwind width utility or CSS length. */
  w?: string;
  /** Hint height. */
  h?: string;
}

/**
 * Shimmering placeholder. Uses the global `animate-shimmer` keyframes over a
 * three-stop gradient. Variants match the most common UI skeletons.
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  function Skeleton(
    { className, variant = 'line', w, h, style, ...props },
    ref,
  ) {
    const geometry: Record<NonNullable<SkeletonProps['variant']>, string> = {
      line: 'h-3 w-full',
      row: 'h-11 w-full',
      avatar: 'h-8 w-8 rounded-full',
      block: 'h-24 w-full',
    };
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn(
          'animate-shimmer rounded-sm',
          'bg-[linear-gradient(90deg,hsl(220_11%_13%)_0%,hsl(220_11%_16%)_50%,hsl(220_11%_13%)_100%)]',
          'bg-[length:200%_100%]',
          geometry[variant],
          className,
        )}
        style={{ width: w ?? undefined, height: h ?? undefined, ...style }}
        {...props}
      />
    );
  },
);
