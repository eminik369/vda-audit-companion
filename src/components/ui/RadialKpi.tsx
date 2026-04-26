'use client';

import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts';
import { type ReactNode } from 'react';
import { chartTheme } from './chart-theme';

export interface RadialKpiProps {
  /** Value in 0..100 (percent). */
  value: number;
  /** Main displayed text (e.g. "87%"). Defaults to `${value}%`. */
  display?: ReactNode;
  /** Small sub-caption beneath the value. */
  sublabel?: ReactNode;
  /** Outer size in px (square). Default 140. */
  size?: number;
  /** Stroke color (defaults to accent orange). */
  color?: string;
}

/**
 * Circular progress KPI. Uses Recharts' RadialBarChart with a 270deg arc.
 * Label is rendered via absolutely-positioned children inside the chart box.
 */
export function RadialKpi({
  value,
  display,
  sublabel,
  size = 140,
  color = chartTheme.line.primary,
}: RadialKpiProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const data = [{ name: 'v', v: clamped, fill: color }];
  return (
    <div
      style={{ width: size, height: size }}
      className="relative inline-flex items-center justify-center"
    >
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="74%"
          outerRadius="92%"
          barSize={10}
          startAngle={225}
          endAngle={-45}
          data={data}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, 100]}
            angleAxisId={0}
            tick={false}
          />
          <RadialBar
            dataKey="v"
            cornerRadius={0}
            background={{ fill: 'hsl(220 11% 15%)' }}
            isAnimationActive={false}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-display text-2xl font-bold tabular-nums text-fg-primary">
          {display ?? `${clamped}%`}
        </div>
        {sublabel ? (
          <div className="label-caps mt-0.5 text-fg-muted">{sublabel}</div>
        ) : null}
      </div>
    </div>
  );
}
