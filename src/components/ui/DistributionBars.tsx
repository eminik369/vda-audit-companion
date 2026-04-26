'use client';

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { chartTheme } from './chart-theme';

export type DistributionSeverity = 'A' | 'B' | 'C' | 'neutral';

export interface DistributionRow {
  category: string;
  value: number;
  severity?: DistributionSeverity;
}

export interface DistributionBarsProps {
  data: DistributionRow[];
  /** Optional numeric formatter (e.g. percent, per-lot). */
  formatValue?: (v: number) => string;
  height?: number;
}

/**
 * Horizontal bar chart for finding distribution. Severity bars are colored by
 * defect-class tokens; neutral bars use the muted accent.
 */
export function DistributionBars({
  data,
  formatValue,
  height = 220,
}: DistributionBarsProps) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 4, right: 16, bottom: 4, left: 24 }}
          barCategoryGap={6}
        >
          <XAxis
            type="number"
            stroke={chartTheme.axis}
            tick={{ fill: chartTheme.axisLabel, fontSize: 10, fontFamily: 'monospace' }}
            axisLine={{ stroke: chartTheme.grid }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="category"
            stroke={chartTheme.axis}
            tick={{ fill: chartTheme.axisLabel, fontSize: 10 }}
            axisLine={{ stroke: chartTheme.grid }}
            tickLine={false}
            width={96}
          />
          <Tooltip
            cursor={{ fill: 'hsl(220 11% 15% / 0.6)' }}
            contentStyle={{
              background: chartTheme.tooltipBg,
              border: `1px solid ${chartTheme.tooltipBorder}`,
              borderRadius: 2,
              fontSize: 11,
              color: 'hsl(220 10% 95%)',
            }}
            formatter={(value: number) => [
              formatValue ? formatValue(value) : value,
              'Value',
            ]}
          />
          <Bar dataKey="value" radius={[0, 0, 0, 0]}>
            {data.map((row, idx) => {
              const color =
                row.severity === 'A'
                  ? chartTheme.defect.A
                  : row.severity === 'B'
                    ? chartTheme.defect.B
                    : row.severity === 'C'
                      ? chartTheme.defect.C
                      : chartTheme.line.neutral;
              return <Cell key={`cell-${idx}`} fill={color} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
