import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { listCsrs, getGapAnalysis } from '@/server/queries/csr';
import { ClauseChip } from '@/components/ui/ClauseChip';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { RadialKpi } from '@/components/ui/RadialKpi';
import { StencilDivider } from '@/components/ui/StencilDivider';
import { EmptyState } from '@/components/ui/EmptyState';
import { ToolGuide } from '@/components/ui';
import { BookOpen } from 'lucide-react';

export const metadata: Metadata = { title: 'CSR' };

export default async function CsrPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'csr' });
  const [csrs, gap] = await Promise.all([listCsrs({}), getGapAnalysis()]);
  const coveragePct = Math.round((gap.coverageScore ?? 0) * 100);
  const byCustomer = csrs.reduce<Record<string, typeof csrs>>((acc, c: any) => {
    const key = c.customerName ?? c.customer ?? '—';
    (acc[key] = acc[key] || []).push(c);
    return acc;
  }, {});

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">{t('title')}</h1>
        <p className="text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'CSR OEM (gap analysis euristica)', en: 'OEM CSR (heuristic gap analysis)' }}
        whatItDoes={{
          it: 'Matrice CSR per cliente OEM con copertura percentuale, gap analysis (ID gap, atteso vs attuale, severity) e tabella con frequenza, control plan richiesto, clausola di riferimento. La gap analysis è euristica (control plan mancante, certificati scaduti, frequenza superata).',
          en: 'OEM CSR matrix with coverage %, gap analysis (gap id, expected vs actual, severity) and table with frequency, required control plan, referenced clause. Gap analysis is heuristic (missing control plan, stale certificates, overdue frequency).',
        }}
        inputs={{
          it: 'listCsrs({}) e getGapAnalysis() — letture DB. Nessun input manuale: i CSR vengono importati dal sistema cliente.',
          en: 'listCsrs({}) and getGapAnalysis() — DB reads. No manual input: CSRs are imported from the customer system.',
        }}
        buttons={{
          it: [
            'Card "CSR Coverage" → solo lettura, mostra radial KPI con percentuale.',
            'Riga gap → click per acknowledge/risoluzione (acknowledgeGap, markGapResolved).',
            'Tabella CSR → click su riga per dettaglio (se implementata in futuro).',
          ],
          en: [
            '"CSR Coverage" card → read-only radial KPI with percentage.',
            'Gap row → click to acknowledge/resolve (acknowledgeGap, markGapResolved).',
            'CSR table → click row for detail (if implemented later).',
          ],
        }}
        outputs={{
          it: 'CsrGap rows in DB con severity e status. AiSuggestion con kind=CSR_GAP per ogni esecuzione di gap analysis.',
          en: 'CsrGap rows in DB with severity and status. AiSuggestion with kind=CSR_GAP for each gap analysis run.',
        }}
        toMakeOperational={{
          it: [
            'Connettore al portale CSR del cliente OEM (Volkswagen Group Supplier Portal, Stellantis SupplierConnect, BMW B2B) o al sistema interno (SAP MM, Salesforce).',
            'Schedulazione: pull notturno dei CSR aggiornati con diff vs versione precedente.',
            'Notifica al supplier development quando un CSR cambia versione.',
            'Sostituire le euristiche con AI agent che legge il PDF CSR e mappa i requisiti su clausole VDA/IATF (LLM + structured output).',
          ],
          en: [
            'Connector to the OEM CSR portal (VW Group Supplier Portal, Stellantis SupplierConnect, BMW B2B) or internal system (SAP MM, Salesforce).',
            'Schedule: nightly pull of updated CSRs with diff vs previous version.',
            'Notify supplier development when a CSR version changes.',
            'Replace heuristics with an AI agent that reads the CSR PDF and maps requirements to VDA/IATF clauses (LLM + structured output).',
          ],
        }}
        manualChecklist={[
          { it: 'Accesso al portale CSR OEM ottenuto e credenziali in vault.', en: 'OEM CSR portal access granted and credentials stored in vault.' },
          { it: 'Mapping CSR → clausole VDA validato dal Quality Manager.', en: 'CSR → VDA clauses mapping signed off by the Quality Manager.' },
          { it: 'Allerta su scadenza certificati (TISAX, IATF) configurato.', en: 'Certificate-expiry alerts (TISAX, IATF) configured.' },
        ]}
      />

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-4 rounded-lg border border-border bg-bg-elevated p-4">
          <span className="label-caps text-fg-subtle">CSR Coverage</span>
          <div className="mt-4 flex items-center gap-4">
            <RadialKpi value={coveragePct} size={96} display={<span className="font-display text-lg">{coveragePct}%</span>} />
            <div className="space-y-1">
              <div className="font-mono text-xs text-fg-muted">{csrs.length} CSRs</div>
              <div className="font-mono text-xs text-fg-muted">{gap.openGaps ?? 0} open gaps</div>
              <div className="font-mono text-xs text-fg-muted">{gap.resolvedGaps ?? 0} resolved</div>
            </div>
          </div>
        </div>

        <div className="col-span-8 rounded-lg border border-border bg-bg-elevated p-4">
          <h2 className="label-caps mb-3 text-fg-subtle">Gap Analysis</h2>
          {(gap.gaps ?? []).length === 0 ? (
            <p className="text-xs text-fg-subtle">{t('gapAnalysis.allCompliant')}</p>
          ) : (
            <ul className="space-y-2">
              {(gap.gaps ?? []).slice(0, 6).map((g: any, i: number) => (
                <li
                  key={i}
                  className="flex items-center justify-between gap-3 rounded-sm border border-border-subtle bg-bg-sunken p-2"
                >
                  <div className="flex-1">
                    <div className="text-xs text-fg-primary">{g.subject ?? g.type}</div>
                    <div className="font-mono text-2xs text-fg-muted">
                      {g.expected ?? '—'} ↔ {g.actual ?? '—'}
                    </div>
                  </div>
                  {g.clauseRef && <ClauseChip refText={g.clauseRef} />}
                  <StatusBadge
                    tone={g.severity === 'HIGH' ? 'danger' : g.severity === 'MEDIUM' ? 'warning' : 'info'}
                    label={g.severity ?? 'OPEN'}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <StencilDivider label="CSR Matrix" />

      {csrs.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6 text-fg-faint" />}
          title={t('empty')}
          compact
        />
      ) : (
        <div className="space-y-4">
          {Object.entries(byCustomer).map(([customer, list]) => (
            <div key={customer} className="rounded-lg border border-border bg-bg-surface">
              <header className="flex items-center justify-between border-b border-border-subtle px-4 py-2">
                <span className="font-display text-base text-fg-primary">{customer}</span>
                <span className="font-mono text-xs text-fg-muted">{list.length} CSRs</span>
              </header>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="label-caps border-b border-border-subtle text-fg-subtle">
                    <th className="h-8 px-3 text-left">ID</th>
                    <th className="h-8 px-3 text-left">Standard</th>
                    <th className="h-8 px-3 text-left">{locale === 'it' ? 'Frequenza' : 'Frequency'}</th>
                    <th className="h-8 px-3 text-left">Control Plan</th>
                    <th className="h-8 px-3 text-left">Clause</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c: any) => (
                    <tr key={c.id} className="border-b border-border-subtle last:border-0 hover:bg-bg-hover">
                      <td className="h-10 px-3 font-mono text-xs tabular-nums text-fg-muted">
                        {c.reference ?? c.csrId ?? c.id.slice(0, 8)}
                      </td>
                      <td className="h-10 px-3 text-xs text-fg-primary">
                        {c.standard ?? c.title ?? '—'}
                      </td>
                      <td className="h-10 px-3 font-mono text-xs text-fg-muted">
                        {c.frequency ?? c.frequencyMonths ?? '—'}
                      </td>
                      <td className="h-10 px-3">
                        <StatusBadge
                          tone={c.controlPlanRequired ? 'success' : 'neutral'}
                          label={c.controlPlanRequired ? 'REQUIRED' : 'OPT'}
                        />
                      </td>
                      <td className="h-10 px-3">
                        {c.clauseRef && <ClauseChip refText={c.clauseRef} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
