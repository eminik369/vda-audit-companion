'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { type ReactNode } from 'react';
import { chartTheme } from './chart-theme';

export interface SpcPoint {
  t: string;
  value: number;
}

export interface SpcChartProps {
  data: SpcPoint[];
  /** Upper specification / control limit. */
  usl?: number;
  /** Lower specification / control limit. */
  lsl?: number;
  mean?: number;
  unit?: string;
  height?: number;
  /** Title rendered above the chart. */
  title?: ReactNode;
}

interface SpcDotProps {
  cx?: number;
  cy?: number;
  payload?: SpcPoint;
  usl?: number;
  lsl?: number;
}

function SpcDot({ cx, cy, payload, usl, lsl }: SpcDotProps) {
  if (cx == null || cy == null || payload == null) return null;
  const out =
    (typeof usl === 'number' && payload.value > usl) ||
    (typeof lsl === 'number' && payload.value < lsl);
  if (!out) {
    return (
      <circle cx={cx} cy={cy} r={1.5} fill={chartTheme.line.primary} />
    );
  }
  // Ringed diamond for out-of-limit points.
  const r = 5;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={chartTheme.reference.ucl} strokeWidth={1} opacity={0.7} />
      <path
        d={`M ${cx} ${cy - r + 1.5} L ${cx + r - 1.5} ${cy} L ${cx} ${cy + r - 1.5} L ${cx - r + 1.5} ${cy} Z`}
        fill={chartTheme.reference.ucl}
      />
    </g>
  );
}

/**
 * Statistical process control chart. Line with UCL/LCL/mean reference lines.
 * Points outside spec become ringed diamonds.
 */
export function SpcChart({
  data,
  usl,
  lsl,
  mean,
  unit,
  height = 200,
  title,
}: SpcChartProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      {title ? (
        <div className="label-caps text-fg-muted">{title}</div>
      ) : null}
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 4 }}>
            <CartesianGrid stroke={chartTheme.grid} strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="t"
              stroke={chartTheme.axis}
              tick={{ fill: chartTheme.axisLabel, fontSize: 10, fontFamily: 'monospace' }}
              tickLine={false}
              axisLine={{ stroke: chartTheme.grid }}
            />
            <YAxis
              stroke={chartTheme.axis}
              tick={{ fill: chartTheme.axisLabel, fontSize: 10, fontFamily: 'monospace' }}
              tickLine={false}
              axisLine={{ stroke: chartTheme.grid }}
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
              labelStyle={{ fontFamily: 'monospace' }}
              formatter={(value: number) => [`${value}${unit ?? ''}`, 'Value']}
            />
            {typeof mean === 'number' ? (
              <ReferenceLine
                y={mean}
                stroke={chartTheme.reference.mean}
                strokeDasharray="4 4"
                label={{
                  value: `x̄ ${mean.toFixed(2)}`,
                  fontSize: 10,
                  fill: chartTheme.axisLabel,
                  position: 'insideTopRight',
                }}
              />
            ) : null}
            {typeof usl === 'number' ? (
              <ReferenceLine
                y={usl}
                stroke={chartTheme.reference.ucl}
                strokeDasharray="2 2"
                label={{
                  value: `UCL ${usl}`,
                  fontSize: 10,
                  fill: chartTheme.reference.ucl,
                  position: 'insideTopRight',
                }}
              />
            ) : null}
            {typeof lsl === 'number' ? (
              <ReferenceLine
                y={lsl}
                stroke={chartTheme.reference.lcl}
                strokeDasharray="2 2"
                label={{
                  value: `LCL ${lsl}`,
                  fontSize: 10,
                  fill: chartTheme.reference.lcl,
                  position: 'insideBottomRight',
                }}
              />
            ) : null}
            <Line
              type="linear"
              dataKey="value"
              stroke={chartTheme.line.primary}
              strokeWidth={1.25}
              dot={<SpcDot usl={usl} lsl={lsl} />}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
