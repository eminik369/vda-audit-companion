/**
 * Shared chart-theme tokens. Kept in a tiny file so both server-rendered
 * wrappers and client chart components import the same constants.
 */

export const chartTheme = {
  grid: 'hsl(220 10% 18% / 0.5)',
  axis: 'hsl(220 8% 42%)',
  axisLabel: 'hsl(220 8% 65%)',
  line: {
    primary: 'hsl(24 95% 55%)',
    muted: 'hsl(200 80% 55%)',
    neutral: 'hsl(220 8% 55%)',
    success: 'hsl(145 55% 45%)',
  },
  defect: {
    A: 'hsl(355 78% 48%)',
    B: 'hsl(28 90% 52%)',
    C: 'hsl(48 95% 55%)',
  },
  reference: {
    ucl: 'hsl(0 75% 55%)',
    lcl: 'hsl(0 75% 55%)',
    mean: 'hsl(220 8% 55%)',
  },
  tooltipBg: 'hsl(220 11% 13%)',
  tooltipBorder: 'hsl(220 10% 26%)',
} as const;

export type ChartTheme = typeof chartTheme;
