'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { WormSeal } from '@/components/ui/WormSeal';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { useToast } from '@/components/ui/useToast';
import { sealPackage } from '@/server/actions/packages';
import { Lock, LockOpen, Download, FileCheck2 } from 'lucide-react';

interface Pkg {
  id: string;
  code?: string;
  auditRunCode?: string;
  sealed: boolean;
  signedBy?: string;
  signedAt?: string | null;
  hash?: string;
  coverageScore?: number;
  status?: string;
  createdAt: string;
}

interface Props {
  packages: Pkg[];
  currentUserId: string;
  currentUserEmail: string;
}

export function ReportsView({ packages, currentUserId, currentUserEmail }: Props) {
  const t = useTranslations('reports');
  const router = useRouter();
  const { toast } = useToast();
  const [sel, setSel] = useState<Pkg | null>(packages[0] ?? null);
  const [pending, start] = useTransition();
  const [freshSigned, setFreshSigned] = useState<
    Record<string, { signedAt: string; signature: string }>
  >({});

  const sealed = packages.filter((p) => p.sealed || freshSigned[p.id]);
  const drafts = packages.filter((p) => !p.sealed && !freshSigned[p.id]);

  const seal = () => {
    if (!sel) return;
    start(async () => {
      const res = await sealPackage({
        packageId: sel.id,
        signedById: currentUserId,
      });
      if (res.ok) {
        setFreshSigned((prev) => ({
          ...prev,
          [sel.id]: { signedAt: res.data.signedAt, signature: res.data.signature },
        }));
        toast({
          variant: 'success',
          title: 'Package sealed',
          description: `HMAC-SHA256 signature ${res.data.signature.slice(0, 12)}… — WORM flag set on DB.`,
        });
        router.refresh();
      } else {
        toast({
          variant: 'danger',
          title: 'Sealing failed',
          description: res.error.message,
        });
      }
    });
  };

  const fresh = sel ? freshSigned[sel.id] : undefined;
  const isSealed = !!sel && (sel.sealed || !!fresh);
  const demoHash = sel
    ? (fresh?.signature || sel.hash || `SHA256-${sel.id.toUpperCase().slice(0, 10)}`)
    : '';

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-3">
        <KpiCard label={t('kpis.total')} value={packages.length} />
        <KpiCard
          label={t('kpis.sealed')}
          value={sealed.length}
          trend={{
            direction: 'up',
            value: `${sealed.length}/${packages.length}`,
            positive: true,
          }}
        />
        <KpiCard label={t('kpis.drafts')} value={drafts.length} />
        <KpiCard
          label={t('kpis.lastExport')}
          value={
            packages[0]
              ? new Date(packages[0].createdAt).toISOString().slice(0, 10)
              : '—'
          }
        />
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-7 overflow-hidden rounded-lg border border-border bg-bg-surface">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="label-caps border-b border-border bg-bg-surface text-fg-subtle">
                <th className="h-9 px-3 text-left">{t('table.code')}</th>
                <th className="h-9 px-3 text-left">{t('table.state')}</th>
                <th className="h-9 px-3 text-left">{t('table.signedBy')}</th>
                <th className="h-9 px-3 text-left">{t('table.hash')}</th>
                <th className="h-9 px-3 text-right">{t('table.date')}</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((p) => {
                const state = p.sealed || freshSigned[p.id] ? 'SEALED' : 'DRAFT';
                return (
                  <tr
                    key={p.id}
                    onClick={() => setSel(p)}
                    className={`cursor-pointer border-b border-border-subtle transition-colors hover:bg-bg-hover ${
                      sel?.id === p.id
                        ? 'bg-accent-faint/20 shadow-[inset_2px_0_0_hsl(24_95%_55%)]'
                        : ''
                    }`}
                  >
                    <td className="h-11 px-3 font-mono text-xs tabular-nums text-fg-muted">
                      {p.code ?? `PKG-${p.id.slice(0, 6).toUpperCase()}`}
                    </td>
                    <td className="h-11 px-3">
                      <StatusBadge
                        tone={state === 'SEALED' ? 'success' : 'warning'}
                        label={state}
                      />
                    </td>
                    <td className="h-11 px-3 text-xs text-fg-primary">
                      {p.signedBy ?? '—'}
                    </td>
                    <td className="h-11 px-3 font-mono text-xs text-fg-muted">
                      {(p.hash ?? 'SHA256-' + p.id.slice(0, 10).toUpperCase()).slice(0, 18)}
                    </td>
                    <td className="h-11 px-3 text-right font-mono text-xs text-fg-muted">
                      {new Date(p.createdAt).toISOString().slice(0, 10)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <aside className="col-span-5 space-y-4">
          {!sel ? (
            <div className="rounded-lg border border-border bg-bg-elevated p-6 text-center text-xs text-fg-subtle">
              {t('selectPackage')}
            </div>
          ) : (
            <div className="rounded-lg border border-border bg-bg-elevated p-5">
              <header className="mb-4 flex items-center gap-3">
                <FileCheck2 className="h-5 w-5 text-accent" />
                <span className="font-mono text-base tabular-nums text-fg-primary">
                  {sel.code ?? `PKG-${sel.id.slice(0, 6).toUpperCase()}`}
                </span>
                <StatusBadge
                  tone={isSealed ? 'success' : 'warning'}
                  label={isSealed ? 'SEALED' : 'DRAFT'}
                />
              </header>

              <div className="flex justify-center py-6">
                <WormSeal
                  hash={demoHash}
                  signedAt={
                    fresh
                      ? new Date(fresh.signedAt)
                      : sel.signedAt
                        ? new Date(sel.signedAt)
                        : isSealed
                          ? new Date()
                          : null
                  }
                  signedBy={sel.signedBy ?? currentUserEmail}
                  animate={!sel.sealed && !!fresh}
                  sealed={isSealed}
                />
              </div>

              <div className="space-y-2 border-t border-border-subtle pt-3 text-xs">
                <Row label={t('packageViewer.algorithm')} value="SHA-256" mono />
                <Row label={t('packageViewer.hash')} value={demoHash.slice(0, 24)} mono />
                <Row
                  label={t('packageViewer.signedAt')}
                  value={
                    isSealed
                      ? new Date(
                          fresh?.signedAt ?? sel.signedAt ?? Date.now(),
                        )
                          .toISOString()
                          .slice(0, 16)
                          .replace('T', ' ')
                      : '—'
                  }
                  mono
                />
                <Row label={t('packageViewer.signedBy')} value={sel.signedBy ?? currentUserEmail} />
              </div>

              <div className="mt-4 flex items-center gap-2">
                {!isSealed ? (
                  <Button variant="primary" onClick={seal} disabled={pending}>
                    <Lock className="mr-2 h-4 w-4" />
                    {pending ? t('sealing') : t('sealAndSign')}
                  </Button>
                ) : (
                  <Button variant="secondary">
                    <LockOpen className="mr-2 h-4 w-4" />
                    {t('unseal')}
                  </Button>
                )}
                <Button variant="secondary" onClick={() => window.print()}>
                  <Download className="mr-2 h-4 w-4" />
                  {t('downloadPdf')}
                </Button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="label-caps-2xs text-fg-subtle">{label}</span>
      <span className={mono ? 'font-mono text-fg-primary' : 'text-fg-primary'}>{value}</span>
    </div>
  );
}
