import 'server-only';

import { prisma } from '@/lib/db';

import { clamp, simulateDelay } from './shared';

export interface Anomaly {
  timestamp: string;
  parameter: string;
  value: number;
  limit: number;
  kind: 'out-of-limit' | 'drift' | 'cluster';
  confidence: number;
}

export interface DetectAnomaliesResult {
  anomalies: Anomaly[];
  score: number;
}

interface DetectAnomaliesInput {
  lotId: string;
  testType?: string;
}

/**
 * Lightweight SPC-style rule set:
 *   - out-of-limit: value > USL or < LSL
 *   - drift: moving-average window (5) shift > 0.5 * sigma
 *   - cluster: 3 consecutive fails on the same characteristic
 */
export async function detectAnomalies(
  input: DetectAnomaliesInput,
): Promise<DetectAnomaliesResult> {
  await simulateDelay(`anomaly:${input.lotId}`, 300, 700);

  const results = await prisma.testResult.findMany({
    where: {
      lotId: input.lotId,
      ...(input.testType ? { characteristic: input.testType } : {}),
    },
    orderBy: { measuredAt: 'asc' },
  });

  if (results.length === 0) {
    return { anomalies: [], score: 0 };
  }

  const grouped = new Map<string, typeof results>();
  for (const r of results) {
    const arr = grouped.get(r.characteristic);
    if (arr) arr.push(r);
    else grouped.set(r.characteristic, [r]);
  }

  const anomalies: Anomaly[] = [];

  for (const [characteristic, series] of grouped) {
    const sigma =
      series.find((r) => r.sigma && r.sigma > 0)?.sigma ??
      estimateSigma(series.map((r) => r.value));

    // out-of-limit
    for (const r of series) {
      if (r.value > r.usl) {
        anomalies.push({
          timestamp: r.measuredAt.toISOString(),
          parameter: characteristic,
          value: r.value,
          limit: r.usl,
          kind: 'out-of-limit',
          confidence: 0.95,
        });
      } else if (r.value < r.lsl) {
        anomalies.push({
          timestamp: r.measuredAt.toISOString(),
          parameter: characteristic,
          value: r.value,
          limit: r.lsl,
          kind: 'out-of-limit',
          confidence: 0.95,
        });
      }
    }

    // drift via 5-point moving average shift
    const windowSize = 5;
    if (series.length >= windowSize * 2) {
      const values = series.map((r) => r.value);
      const meanAll =
        values.reduce((acc, v) => acc + v, 0) / values.length;
      for (let i = windowSize; i < values.length - windowSize; i++) {
        const window = values.slice(i - windowSize, i);
        const windowMean =
          window.reduce((acc, v) => acc + v, 0) / windowSize;
        const shift = Math.abs(windowMean - meanAll);
        if (shift > sigma * 0.5) {
          anomalies.push({
            timestamp: series[i].measuredAt.toISOString(),
            parameter: characteristic,
            value: windowMean,
            limit: meanAll,
            kind: 'drift',
            confidence: clamp(0.6 + shift / (sigma * 3), 0.6, 0.95),
          });
          i += windowSize; // skip ahead to avoid spamming adjacent points
        }
      }
    }

    // cluster: 3 consecutive fails on same characteristic
    let streak = 0;
    for (let i = 0; i < series.length; i++) {
      if (!series[i].pass) {
        streak += 1;
        if (streak === 3) {
          anomalies.push({
            timestamp: series[i].measuredAt.toISOString(),
            parameter: characteristic,
            value: series[i].value,
            limit: series[i].usl,
            kind: 'cluster',
            confidence: 0.88,
          });
        }
      } else {
        streak = 0;
      }
    }
  }

  const score = clamp(anomalies.length / Math.max(10, results.length / 2), 0, 1);
  return {
    anomalies,
    score: Number(score.toFixed(3)),
  };
}

function estimateSigma(values: number[]): number {
  if (values.length < 2) return 1;
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  const variance =
    values.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) /
    (values.length - 1);
  return Math.sqrt(Math.max(variance, 1e-9));
}
