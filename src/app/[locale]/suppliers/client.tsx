'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Factory } from 'lucide-react';
import type { SupplierRow } from '@/server/queries/suppliers';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Drawer } from '@/components/ui/Drawer';
import { Sparkline } from '@/components/ui/Sparkline';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { StencilDivider } from '@/components/ui/StencilDivider';
import { cn } from '@/lib/cn';

type InitialDetail = Awaited<
  ReturnType<typeof import('@/server/queries/suppliers').getSupplier>
>;

interface Props {
  locale: string;
  rows: SupplierRow[];
  kpis: { total: number; compliant: number; atRisk: number; tier1: number };
  initialDetail: InitialDetail;
}

function tisaxVariant(s: string): 'success' | 'warning' | 'danger' | 'neutral' {
  if (s === 'ACTIVE' || s === 'COMPLIANT') return 'success';
  if (s === 'IN_PROGRESS' || s === 'PENDING') return 'warning';
  if (s === 'NONE' || s === 'EXPIRED' || s === 'NOT_REGISTERED') return 'danger';
  return 'neutral';
}

function riskSpark(score: number) {
  const base = [0.3, 0.4, 0.5, 0.55, 0.6, 0.7, 0.72, 0.75];
  const scale = Math.min(score / 100 + 0.2, 1);
  return base.map((b, i) => b * scale + (i / 12) * 0.2);
}

export function SuppliersClient({ rows, kpis, initialDetail }: Props) {
  const t = useTranslations('suppliers');
  const tc = useTranslations('common');
  const tStatus = useTranslations('status');
  const [selected, setSelected] = useState<SupplierRow | null>(rows[0] ?? null);
  const [detail, setDetail] = useState<InitialDetail>(initialDetail);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [q, setQ] = useState('');
  const [tier, setTier] = useState<number | 'all'>('all');
  const [tisax, setTisax] = useState<string | 'all'>('all');

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (q && !`${r.name} ${r.code} ${r.country}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (tier !== 'all' && r.tier !== tier) return false;
      if (tisax !== 'all' && r.tisaxStatus !== tisax) return false;
      return true;
    });
  }, [rows, q, tier, tisax]);

  const openRow = async (r: SupplierRow) => {
    setSelected(r);
    setDrawerOpen(true);
    if (detail?.id !== r.id) {
      try {
        const res = await fetch(`/api/suppliers/${r.id}`);
        if (res.ok) setDetail(await res.json());
      } catch {
        /* noop */
      }
    }
  };

  return (
    <section className="flex h-full flex-col gap-6 p-6">
      <header className="flex items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-fg-primary">
            {t('title')}
          </h1>
          <p className="text-sm text-fg-muted">{t('subtitle')}</p>
        </div>
      </header>

      <div className="grid grid-cols-kpi-4 gap-3">
        <KpiCard
          label={t('kpis.total')}
          value={kpis.total}
        />
        <KpiCard
          label={t('kpis.compliant')}
          value={`${Math.round((kpis.compliant / Math.max(kpis.total, 1)) * 100)}%`}
          trend={{ direction: 'up', value: `${kpis.compliant}/${kpis.total}`, positive: true }}
        />

        <KpiCard
          label={t('kpis.atRisk')}
          value={kpis.atRisk}
          trend={{ direction: 'flat', value: `${Math.round((kpis.atRisk / Math.max(kpis.total, 1)) * 100)}%`, positive: false }}
        />
        <KpiCard
          label={t('kpis.tier1')}
          value={kpis.tier1}
        />
      </div>

      <StencilDivider label={t('table.title')} />

      <div className="flex items-center gap-3">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={tc('search') + '…'}
          className="max-w-xs"
        />
        <select
          value={String(tier)}
          onChange={(e) => setTier(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          className="h-9 rounded border border-border bg-bg-surface px-2 text-sm text-fg-primary"
        >
          <option value="all">{t('filters.tier')}: {tc('all')}</option>
          <option value="1">T1</option>
          <option value="2">T2</option>
          <option value="3">T3</option>
        </select>
        <select
          value={tisax}
          onChange={(e) => setTisax(e.target.value)}
          className="h-9 rounded border border-border bg-bg-surface px-2 text-sm text-fg-primary"
        >
          <option value="all">TISAX: {tc('all')}</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="IN_PROGRESS">IN PROGRESS</option>
          <option value="NONE">NONE</option>
          <option value="EXPIRED">EXPIRED</option>
        </select>
        <span className="ml-auto font-mono text-xs text-fg-subtle">
          {filtered.length} / {rows.length}
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-bg-surface">
        {filtered.length === 0 ? (
          <div className="p-10">
            <EmptyState
              title={tc('noData')}
              description={tc('selectRow')}
              icon={<Factory className="h-6 w-6 text-fg-faint" />}
            />
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="label-caps border-b border-border bg-bg-surface text-fg-subtle">
                <th className="h-9 px-3 text-left">{t('table.code')}</th>
                <th className="h-9 px-3 text-left">{t('table.name')}</th>
                <th className="h-9 px-3 text-left">{t('table.country')}</th>
                <th className="h-9 px-3 text-left">{t('table.tier')}</th>
                <th className="h-9 px-3 text-left">TISAX</th>
                <th className="h-9 px-3 text-left">{t('table.risk')}</th>
                <th className="h-9 px-3 text-right">{t('table.certs')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => openRow(r)}
                  className={cn(
                    'cursor-pointer border-b border-border-subtle transition-colors hover:bg-bg-hover',
                    selected?.id === r.id && 'bg-accent-faint/20 shadow-[inset_2px_0_0_hsl(24_95%_55%)]',
                  )}
                >
                  <td className="h-11 px-3 font-mono text-xs tabular-nums text-fg-muted">{r.code}</td>
                  <td className="h-11 px-3 text-fg-primary">{r.name}</td>
                  <td className="h-11 px-3 font-mono text-xs text-fg-muted">{r.country}</td>
                  <td className="h-11 px-3">
                    <Chip variant="neutral" size="sm">T{r.tier}</Chip>
                  </td>
                  <td className="h-11 px-3">
                    <StatusBadge tone={tisaxVariant(r.tisaxStatus)} label={r.tisaxStatus} />
                  </td>
                  <td className="h-11 px-3">
                    <div className="flex items-center gap-2">
                      <Sparkline data={riskSpark(r.riskScore)} />
                      <span className="font-mono text-xs tabular-nums text-fg-primary">
                        {r.riskScore}
                      </span>
                    </div>
                  </td>
                  <td className="h-11 px-3 text-right font-mono text-xs tabular-nums text-fg-muted">
                    {r.certsCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} title={selected?.name ?? ''}>
        {selected && detail ? (
          <div className="flex flex-col gap-4 p-4">
            <div className="space-y-2 rounded-lg border border-border bg-bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="label-caps text-fg-subtle">{t('drawer.code')}</span>
                <span className="font-mono text-sm text-fg-primary">{detail.code}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="label-caps text-fg-subtle">{t('drawer.country')}</span>
                <span className="font-mono text-sm text-fg-primary">{detail.country}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="label-caps text-fg-subtle">{t('drawer.tier')}</span>
                <span className="font-mono text-sm text-fg-primary">T{detail.tier}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="label-caps text-fg-subtle">TISAX</span>
                <StatusBadge tone={tisaxVariant(detail.tisaxStatus)} label={detail.tisaxStatus} />
              </div>
              <div className="flex items-center justify-between">
                <span className="label-caps text-fg-subtle">{t('drawer.risk')}</span>
                <span className="font-mono text-sm text-fg-primary">{detail.riskScore}/100</span>
              </div>
            </div>

            <section>
              <h4 className="label-caps mb-2 text-fg-subtle">{t('drawer.certificates')}</h4>
              <ul className="space-y-1">
                {detail.certificates.slice(0, 6).map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between rounded-sm border border-border-subtle bg-bg-sunken px-2 py-1 text-xs"
                  >
                    <span className="text-fg-primary">{c.title}</span>
                    <span className="font-mono text-fg-muted">{c.reference}</span>
                  </li>
                ))}
                {detail.certificates.length === 0 && (
                  <li className="text-xs text-fg-subtle">{tc('noData')}</li>
                )}
              </ul>
            </section>

            <section>
              <h4 className="label-caps mb-2 text-fg-subtle">{t('drawer.recentLots')}</h4>
              <ul className="space-y-1">
                {detail.recentLots.slice(0, 6).map((l) => (
                  <li
                    key={l.id}
                    className="flex items-center justify-between rounded-sm border border-border-subtle bg-bg-sunken px-2 py-1 text-xs"
                  >
                    <span className="font-mono text-fg-muted">{l.lotNumber}</span>
                    <span className="text-fg-primary">{l.productPart}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wide text-fg-subtle">
                      {tStatus(l.status.toLowerCase())}
                    </span>
                  </li>
                ))}
                {detail.recentLots.length === 0 && (
                  <li className="text-xs text-fg-subtle">{tc('noData')}</li>
                )}
              </ul>
            </section>

            <div className="flex items-center gap-2 border-t border-border-subtle pt-3">
              <Button variant="secondary" size="sm">
                {t('drawer.recomputeRisk')}
              </Button>
              <Button variant="ghost" size="sm">
                {t('drawer.addTisaxEvidence')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-xs text-fg-subtle">{tc('loading')}</div>
        )}
      </Drawer>
    </section>
  );
}
