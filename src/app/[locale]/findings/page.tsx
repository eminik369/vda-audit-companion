import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { listFindings } from '@/server/queries/findings';
import { Link } from '@/i18n/routing';
import { SeverityChip } from '@/components/ui/SeverityChip';
import { ClauseChip } from '@/components/ui/ClauseChip';
import { StatusBadge, type StatusBadgeTone } from '@/components/ui/StatusBadge';
import { StencilDivider } from '@/components/ui/StencilDivider';
import { EmptyState } from '@/components/ui/EmptyState';
import { ToolGuide } from '@/components/ui';
import { AlertTriangle } from 'lucide-react';

export const metadata: Metadata = { title: 'Findings' };

function statusTone(s: string): StatusBadgeTone {
  if (s === 'CLOSED' || s === 'RESOLVED') return 'success';
  if (s === 'IN_CAPA' || s === 'IN_PROGRESS') return 'info';
  if (s === 'ESCALATED') return 'danger';
  if (s === 'OPEN') return 'warning';
  return 'neutral';
}

export default async function FindingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'findings' });
  const rows = await listFindings({});
  const aCount = rows.filter((r) => r.classification === 'A').length;
  const bCount = rows.filter((r) => r.classification === 'B').length;
  const cCount = rows.filter((r) => r.classification === 'C').length;

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">{t('title')}</h1>
        <p className="text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'Rilievi · Lista', en: 'Findings · List' }}
        whatItDoes={{
          it: 'Elenco di tutti i rilievi (findings) emersi dagli audit, con tre KPI per classificazione A/B/C e tabella ordinabile per gravità, clausola, stato e data.',
          en: 'List of every finding raised during audits, with three A/B/C severity KPIs and a sortable table by severity, clause, status, and date.',
        }}
        inputs={{
          it: [
            'Filtri di vista: range temporale, gravità (A/B/C), stato (OPEN/IN_CAPA/CLOSED), audit run, prodotto, fornitore.',
            'Ruolo utente: limita la lista ai finding di sua competenza (auditor vede tutto, owner solo i suoi).',
            'Eventuale ricerca testuale su titolo/descrizione/clausola.',
          ],
          en: [
            'View filters: date range, severity (A/B/C), status (OPEN/IN_CAPA/CLOSED), audit run, product, supplier.',
            'User role: scopes the list to relevant findings (auditor sees all, owner only theirs).',
            'Optional free-text search on title/description/clause.',
          ],
        }}
        buttons={{
          it: [
            'Click sul codice F-XXXXXX → apre /findings/{id} con dettaglio, evidenze e suggerimento AI di classificazione.',
            'Le card KPI A/B/C sono solo lettura: mostrano conteggio e percentuale per gravità.',
          ],
          en: [
            'Click the F-XXXXXX code → opens /findings/{id} with detail, evidence, and AI classification suggestion.',
            'The A/B/C KPI cards are read-only: they show count and percentage per severity.',
          ],
        }}
        outputs={{
          it: 'Solo lettura. La creazione/aggiornamento avviene nelle pagine /audits/runs/[id] e /findings/[id].',
          en: 'Read-only. Create/update happens in /audits/runs/[id] and /findings/[id].',
        }}
        toMakeOperational={{
          it: [
            'Aggiungere filtri salvabili per ruolo (es. "Solo finding A in attesa di me").',
            'Esportazione CSV/Excel della lista filtrata (libreria xlsx server-side).',
            'Notifica push al responsabile quando un finding A passa 24h senza assegnazione.',
          ],
          en: [
            'Add saved filters by role (e.g. "Only A findings waiting on me").',
            'CSV/Excel export of the filtered list (server-side xlsx library).',
            'Push notification to the owner when an A finding sits 24h unassigned.',
          ],
        }}
      />

      <div className="grid grid-cols-3 gap-3">
        {(['A', 'B', 'C'] as const).map((sev) => {
          const count = sev === 'A' ? aCount : sev === 'B' ? bCount : cCount;
          const pct = rows.length > 0 ? (count / rows.length) * 100 : 0;
          return (
            <div
              key={sev}
              className="rounded-lg border border-border bg-bg-elevated p-4"
            >
              <div className="flex items-center justify-between">
                <span className="label-caps-2xs text-fg-subtle">
                  {t('severity')} {sev}
                </span>
                <SeverityChip severity={sev} />
              </div>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-display text-3xl font-bold tabular-nums text-fg-primary">
                  {count}
                </span>
                <span className="font-mono text-xs text-fg-muted">
                  {pct.toFixed(0)}%
                </span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-sm bg-bg-sunken">
                <div
                  className={
                    sev === 'A'
                      ? 'h-full bg-defect-a'
                      : sev === 'B'
                        ? 'h-full bg-defect-b'
                        : 'h-full bg-defect-c'
                  }
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <StencilDivider label={t('table.title')} />

      <div className="overflow-hidden rounded-lg border border-border bg-bg-surface">
        {rows.length === 0 ? (
          <div className="p-10">
            <EmptyState
              icon={<AlertTriangle className="h-6 w-6 text-fg-faint" />}
              title={t('empty')}
              compact
            />
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="label-caps border-b border-border bg-bg-surface text-fg-subtle">
                <th className="h-9 px-3 text-left">{t('table.code')}</th>
                <th className="h-9 px-3 text-left">{t('table.severity')}</th>
                <th className="h-9 px-3 text-left">{t('table.clause')}</th>
                <th className="h-9 px-3 text-left">{t('table.title2')}</th>
                <th className="h-9 px-3 text-left">{t('table.status')}</th>
                <th className="h-9 px-3 text-right">{t('table.created')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 80).map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-border-subtle transition-colors hover:bg-bg-hover"
                >
                  <td className="h-11 px-3 font-mono text-xs tabular-nums text-fg-muted">
                    <Link href={`/findings/${r.id}`} className="hover:text-accent">
                      {`F-${r.id.slice(0, 6).toUpperCase()}`}
                    </Link>
                  </td>
                  <td className="h-11 px-3">
                    <SeverityChip severity={(r.classification || 'C') as 'A' | 'B' | 'C'} showLabel />
                  </td>
                  <td className="h-11 px-3">
                    <ClauseChip refText={r.clauseRef || '—'} />
                  </td>
                  <td className="h-11 px-3 text-fg-primary">{r.title}</td>
                  <td className="h-11 px-3">
                    <StatusBadge tone={statusTone(r.status)} label={r.status} />
                  </td>
                  <td className="h-11 px-3 text-right font-mono text-xs text-fg-muted">
                    {new Date(r.createdAt).toISOString().slice(0, 10)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
