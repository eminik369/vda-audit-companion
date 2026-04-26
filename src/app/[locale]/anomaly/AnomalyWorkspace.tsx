'use client';

import { useEffect, useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import type { LotSpcRow } from '@/server/queries/anomaly';
import { SpcChart } from '@/components/ui/SpcChart';
import { StatusBadge, type StatusBadgeTone } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { KpiCard } from '@/components/ui/KpiCard';
import { useToast } from '@/components/ui/useToast';
import { runAnomalyDetection } from '@/server/actions/anomaly';
import { Activity, RefreshCw, AlertTriangle } from 'lucide-react';

interface TestResult {
  id: string;
  characteristic: string;
  unit: string;
  value: number;
  usl: number;
  lsl: number;
  target: number;
  sigma: number;
  pass: boolean;
  measuredAt: string;
}

interface LotDetail {
  id: string;
  lotNumber: string;
  status: string;
  results: TestResult[];
  product: { partNumber: string; family: string };
  supplier: { name: string } | null;
}

interface Props {
  rows: LotSpcRow[];
}

function statusFor(count: number): StatusBadgeTone {
  if (count === 0) return 'success';
  if (count > 3) return 'danger';
  return 'warning';
}

export function AnomalyWorkspace({ rows }: Props) {
  const t = useTranslations('anomaly');
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(rows[0]?.id ?? null);
  const [detail, setDetail] = useState<LotDetail | null>(null);
  const [pending, start] = useTransition();
  const [anomalies, setAnomalies] = useState<
    Array<{ t: string; value: number; kind: string; parameter: string }>
  >([]);
  const [lastSuggestionId, setLastSuggestionId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedId) return;
    let cancel = false;
    (async () => {
      try {
        const res = await fetch(`/api/anomaly/${selectedId}`);
        if (!cancel && res.ok) {
          setDetail(await res.json());
          setAnomalies([]);
        }
      } catch {
        /* noop */
      }
    })();
    return () => {
      cancel = true;
    };
  }, [selectedId]);

  const runDetect = () => {
    if (!detail || !selectedId) return;
    start(async () => {
      // Real server action: invokes detectAnomalies() → persists AiSuggestion on DB.
      const res = await runAnomalyDetection({ lotId: selectedId });
      if (!res.ok) {
        toast({
          variant: 'danger',
          title: 'Anomaly detection failed',
          description: res.error.message,
        });
        return;
      }
      setLastSuggestionId(res.data.aiSuggestionId);
      // Re-derive visible anomalies from local data for the chart overlay.
      const byChar: Record<string, TestResult[]> = {};
      for (const r of detail.results) (byChar[r.characteristic] ??= []).push(r);
      const first =
        Object.values(byChar).sort((a, b) => b.length - a.length)[0] || [];
      const list = first
        .filter((p) => p.value > p.usl || p.value < p.lsl)
        .slice(0, 5)
        .map((p) => ({
          t: p.measuredAt,
          value: p.value,
          parameter: p.characteristic,
          kind: 'out-of-limit',
        }));
      setAnomalies(list);
      toast({
        variant: 'success',
        title: `Detection complete · score ${res.data.score.toFixed(2)}`,
        description: `${res.data.anomalies} anomalies · AiSuggestion ${res.data.aiSuggestionId.slice(0, 8)} persisted (decision=PENDING).`,
      });
    });
  };

  const activeAlerts = rows.filter((r) => (r.anomalySignals ?? 0) > 0).length;

  const chartData = (() => {
    if (!detail) return { points: [], ucl: 0, lcl: 0, mean: 0 };
    const byChar: Record<string, TestResult[]> = {};
    for (const r of detail.results) (byChar[r.characteristic] ??= []).push(r);
    const top = Object.values(byChar).sort((a, b) => b.length - a.length)[0] || [];
    if (top.length === 0) return { points: [], ucl: 0, lcl: 0, mean: 0 };
    const mean = top.reduce((s, p) => s + p.value, 0) / top.length;
    const ucl = top[0].usl;
    const lcl = top[0].lsl;
    return {
      points: top.map((p) => ({ t: p.measuredAt.slice(5, 16), value: p.value })),
      ucl,
      lcl,
      mean,
    };
  })();

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <KpiCard
          label={t('kpis.lotsMonitored')}
          value={rows.length}
        />
        <KpiCard
          label={t('kpis.activeAlerts')}
          value={activeAlerts}
          trend={{
            direction: activeAlerts > 3 ? 'up' : 'flat',
            value: `${activeAlerts}`,
            positive: activeAlerts === 0,
          }}
        />
        <KpiCard
          label={t('kpis.avgFailureRate')}
          value={
            rows.length
              ? `${((rows.reduce((s, r) => s + r.failureRate, 0) / rows.length) * 100).toFixed(1)}%`
              : '—'
          }
        />
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-5 max-h-[60vh] overflow-y-auto rounded-lg border border-border bg-bg-surface">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-bg-surface">
              <tr className="label-caps border-b border-border text-fg-subtle">
                <th className="h-9 px-3 text-left">{t('table.lot')}</th>
                <th className="h-9 px-3 text-left">{t('table.product')}</th>
                <th className="h-9 px-3 text-right">{t('table.anomalies')}</th>
                <th className="h-9 px-3 text-left">{t('table.status')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 40).map((r) => (
                <tr
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={`cursor-pointer border-b border-border-subtle transition-colors hover:bg-bg-hover ${
                    selectedId === r.id
                      ? 'bg-accent-faint/20 shadow-[inset_2px_0_0_hsl(24_95%_55%)]'
                      : ''
                  }`}
                >
                  <td className="h-11 px-3 font-mono text-xs tabular-nums text-fg-muted">
                    {r.lotNumber.slice(-10)}
                  </td>
                  <td className="h-11 px-3 text-xs text-fg-primary">
                    {r.productPart}
                  </td>
                  <td className="h-11 px-3 text-right font-mono text-xs tabular-nums text-fg-primary">
                    {r.anomalySignals}
                  </td>
                  <td className="h-11 px-3">
                    <StatusBadge
                      tone={statusFor(r.anomalySignals)}
                      label={
                        r.anomalySignals === 0
                          ? 'NORMAL'
                          : r.anomalySignals > 3
                            ? 'ANOMALY'
                            : 'WARNING'
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="col-span-7 space-y-3">
          {!detail ? (
            <div className="rounded-lg border border-border bg-bg-elevated p-10 text-center text-sm text-fg-subtle">
              {t('selectLot')}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between rounded-lg border border-border bg-bg-elevated px-4 py-3">
                <div className="flex items-center gap-4">
                  <Activity className="h-4 w-4 text-accent" />
                  <span className="font-mono text-sm tabular-nums text-fg-primary">
                    {detail.lotNumber}
                  </span>
                  <StatValue label="μ" value={chartData.mean.toFixed(3)} />
                  <StatValue
                    label="σ"
                    value={(
                      detail.results.reduce((s, r) => s + r.sigma, 0) /
                      Math.max(detail.results.length, 1)
                    ).toFixed(3)}
                  />
                  <StatValue
                    label="n"
                    value={String(detail.results.length)}
                  />
                </div>
                <Button variant="primary" size="sm" onClick={runDetect} disabled={pending}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${pending ? 'animate-spin' : ''}`} />
                  {t('runDetection')}
                </Button>
              </div>

              <div className="rounded-lg border border-border bg-bg-elevated p-4">
                {chartData.points.length > 0 ? (
                  <SpcChart
                    data={chartData.points}
                    ucl={chartData.ucl}
                    lcl={chartData.lcl}
                    mean={chartData.mean}
                  />
                ) : (
                  <div className="py-8 text-center text-xs text-fg-subtle">
                    {t('noData')}
                  </div>
                )}
              </div>

              {anomalies.length > 0 && (
                <div className="rounded-lg border border-status-warning/40 bg-status-warning/5 p-4">
                  <h3 className="label-caps mb-2 flex items-center gap-2 text-status-warning">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {t('detectedAnomalies')}
                    {lastSuggestionId && (
                      <span className="ml-auto font-mono text-2xs text-fg-subtle">
                        AiSuggestion · {lastSuggestionId.slice(0, 10)}
                      </span>
                    )}
                  </h3>
                  <ul className="space-y-1">
                    {anomalies.map((a, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between font-mono text-xs tabular-nums"
                      >
                        <span className="text-fg-muted">
                          {new Date(a.t).toISOString().slice(0, 16).replace('T', ' ')}
                        </span>
                        <span className="text-fg-primary">{a.value.toFixed(3)}</span>
                        <span className="text-status-warning">{a.kind}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="label-caps-2xs text-fg-subtle">{label}</span>
      <span className="font-mono text-xs tabular-nums text-fg-primary">{value}</span>
    </div>
  );
}
