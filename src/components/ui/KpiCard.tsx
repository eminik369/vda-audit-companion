import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface KpiTrend {
  direction: 'up' | 'down' | 'flat';
  value: string;
  /** When true/false, colors the arrow by success/danger; when undefined, muted. */
  positive?: boolean;
}

export interface KpiCardProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: ReactNode;
  /** Optional unit appended to the value (shown in muted smaller text). */
  unit?: string;
  /** Trend indicator. */
  trend?: KpiTrend;
  /** Inline sparkline element (use <Sparkline />). */
  sparkline?: ReactNode;
  /** Add the surface-grain overlay to large tiles. */
  grain?: boolean;
  /** Optional sub-label / description line. */
  sublabel?: ReactNode;
  /** Accent left bar (emphasizes live metrics). */
  accentBar?: boolean;
}

function TrendIcon({ direction }: { direction: KpiTrend['direction'] }) {
  if (direction === 'up') return <ArrowUp className="h-3 w-3" aria-hidden="true" />;
  if (direction === 'down') return <ArrowDown className="h-3 w-3" aria-hidden="true" />;
  return <ArrowRight className="h-3 w-3" aria-hidden="true" />;
}

/**
 * Dashboard KPI tile. Small uppercase label, large tabular display value,
 * optional trend + sparkline row underneath.
 */
export const KpiCard = forwardRef<HTMLDivElement, KpiCardProps>(function KpiCard(
  {
    className,
    label,
    value,
    unit,
    trend,
    sparkline,
    grain = false,
    sublabel,
    accentBar = false,
    ...props
  },
  ref,
) {
  const trendTone =
    trend?.positive === true
      ? 'text-[hsl(145_55%_62%)]'
      : trend?.positive === false
        ? 'text-[hsl(0_75%_65%)]'
        : 'text-fg-muted';
  return (
    <div
      ref={ref}
      className={cn(
        'relative flex flex-col gap-2 rounded-lg border border-border bg-bg-elevated p-4',
        'transition-colors duration-cmd ease-cmd hover:border-border-strong',
        grain && 'surface-grain',
        className,
      )}
      {...props}
    >
      {accentBar ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-2 left-0 w-[2px] rounded-sm bg-accent"
        />
      ) : null}
      <div className="label-caps flex items-center justify-between text-fg-muted">
        <span>{label}</span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="font-display text-[40px] font-bold leading-none tracking-tight text-fg-primary tabular-nums">
          {value}
        </span>
        {unit ? (
          <span className="text-xs font-medium text-fg-muted">{unit}</span>
        ) : null}
      </div>
      {(trend || sparkline || sublabel) && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            {trend ? (
              <span className={cn('inline-flex items-center gap-1 font-mono tabular-nums', trendTone)}>
                <TrendIcon direction={trend.direction} />
                {trend.value}
              </span>
            ) : null}
            {sublabel ? (
              <span className="text-xs text-fg-subtle">{sublabel}</span>
            ) : null}
          </div>
          {sparkline ? <div>{sparkline}</div> : null}
        </div>
      )}
    </div>
  );
});
