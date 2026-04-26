'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { chartTheme } from './chart-theme';

export interface TrendSeries {
  id: string;
  label: string;
  color?: string;
  /** Dashed stroke (e.g. baseline / target). */
  dashed?: boolean;
}

export interface TrendLineProps<
  T extends Record<string, number | string>,
> {
  /** Array of rows; each row has xKey + all series' dataKeys. */
  data: T[];
  xKey: keyof T & string;
  series: TrendSeries[];
  /** Chart height. Default 220. */
  height?: number;
  /** Optional unit suffix (e.g. "%"). */
  unit?: string;
  /** Hide the bottom legend. */
  hideLegend?: boolean;
}

/**
 * Multi-series line chart with the house grid/tooltip style.
 */
export function TrendLine<T extends Record<string, number | string>>({
  data,
  xKey,
  series,
  height = 220,
  unit,
  hideLegend = false,
}: TrendLineProps<T>) {
  const palette = [
    chartTheme.line.primary,
    chartTheme.line.muted,
    chartTheme.line.success,
    chartTheme.line.neutral,
  ];
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 6, right: 12, bottom: 4, left: 4 }}>
          <CartesianGrid stroke={chartTheme.grid} strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey={xKey}
            stroke={chartTheme.axis}
            tick={{ fill: chartTheme.axisLabel, fontSize: 10, fontFamily: 'monospace' }}
            axisLine={{ stroke: chartTheme.grid }}
            tickLine={false}
          />
          <YAxis
            stroke={chartTheme.axis}
            tick={{ fill: chartTheme.axisLabel, fontSize: 10, fontFamily: 'monospace' }}
            axisLine={{ stroke: chartTheme.grid }}
            tickLine={false}
            unit={unit}
            width={40}
          />
          <Tooltip
            cursor={{ stroke: chartTheme.grid, strokeDasharray: '2 2' }}
            contentStyle={{
              background: chartTheme.tooltipBg,
              border: `1px solid ${chartTheme.tooltipBorder}`,
              borderRadius: 2,
              fontSize: 11,
              color: 'hsl(220 10% 95%)',
            }}
          />
          {!hideLegend ? (
            <Legend
              iconType="plainline"
              wrapperStyle={{ fontSize: 10, color: chartTheme.axisLabel, paddingTop: 6 }}
            />
          ) : null}
          {series.map((s, i) => (
            <Line
              key={s.id}
              dataKey={s.id}
              name={s.label}
              stroke={s.color ?? palette[i % palette.length]}
              strokeWidth={1.25}
              strokeDasharray={s.dashed ? '3 3' : undefined}
              dot={false}
              isAnimationActive={false}
              type="linear"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
