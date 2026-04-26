import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface SparklineProps extends HTMLAttributes<SVGSVGElement> {
  /** Series of numeric values to plot. */
  data: number[];
  /** Width in px. Default 64. */
  width?: number;
  /** Height in px. Default 20. */
  height?: number;
  /** Stroke color. Default: accent orange. */
  color?: string;
  /** Stroke width. Default 1.5. */
  strokeWidth?: number;
  /** Fill the area below the line with a gradient. Default: false. */
  filled?: boolean;
}

/**
 * Tiny inline line chart (SVG). Zero axes, zero labels, zero runtime deps.
 */
export function Sparkline({
  data,
  width = 64,
  height = 20,
  color = 'hsl(24 95% 55%)',
  strokeWidth = 1.5,
  filled = false,
  className,
  ...props
}: SparklineProps) {
  if (data.length === 0) {
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className={cn('align-middle', className)}
        {...props}
      />
    );
  }
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = data.length > 1 ? width / (data.length - 1) : width;
  const points = data.map((v, i) => {
    const x = i * stepX;
    const y = height - ((v - min) / range) * (height - 2) - 1;
    return [x, y] as const;
  });
  const d = points
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(' ');
  const area = filled
    ? `${d} L${width},${height} L0,${height} Z`
    : null;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn('align-middle', className)}
      aria-hidden="true"
      {...props}
    >
      {filled ? (
        <>
          <defs>
            <linearGradient id="sparkline-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={area ?? ''} fill="url(#sparkline-fill)" />
        </>
      ) : null}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
