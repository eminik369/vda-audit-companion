import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getFinding, getFindingEvidence } from '@/server/queries/findings';
import { SeverityChip } from '@/components/ui/SeverityChip';
import { ClauseChip } from '@/components/ui/ClauseChip';
import { StatusBadge, type StatusBadgeTone } from '@/components/ui/StatusBadge';
import { StencilDivider } from '@/components/ui/StencilDivider';
import { ToolGuide } from '@/components/ui';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = { title: 'Finding detail' };

function statusTone(s: string): StatusBadgeTone {
  if (s === 'CLOSED') return 'success';
  if (s === 'IN_CAPA') return 'info';
  if (s === 'ESCALATED') return 'danger';
  if (s === 'OPEN') return 'warning';
  return 'neutral';
}

export default async function FindingDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const finding = await getFinding(id);
  if (!finding) notFound();
  const evidence = await getFindingEvidence(id);
  const t = await getTranslations({ locale, namespace: 'findings' });

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <Link
        href="/findings"
        className="inline-flex w-fit items-center gap-1 text-xs text-fg-muted hover:text-accent"
      >
        <ArrowLeft className="h-3 w-3" /> {t('back')}
      </Link>

      <header className="flex flex-wrap items-center gap-4">
        <span className="font-mono text-lg tabular-nums text-fg-primary">
          {`F-${finding.id.slice(0, 6).toUpperCase()}`}
        </span>
        <SeverityChip
          severity={(finding.classification || 'C') as 'A' | 'B' | 'C'}
          showLabel
        />
        <StatusBadge tone={statusTone(finding.status)} label={finding.status} />
        {finding.clauseRef && <ClauseChip refText={finding.clauseRef} />}
      </header>

      <h1 className="font-display text-2xl font-semibold text-fg-primary">
        {finding.title}
      </h1>

      <ToolGuide
        pageTitle={{ it: 'Rilievo · Dettaglio', en: 'Finding · Detail' }}
        whatItDoes={{
          it: 'Mostra il singolo finding: descrizione, evidenze allegate, classificazione (A/B/C), suggerimento AI di classificazione, e link al run di origine.',
          en: 'Shows a single finding: description, attached evidence, A/B/C classification, AI classification suggestion, and a link to the source run.',
        }}
        inputs={{
          it: [
            'Titolo + descrizione del rilievo (libera o copiata dalla checklist).',
            'Clausola VDA/IATF di riferimento (es. VDA 6.5 §4.2).',
            'Gravità proposta dall\'auditor (A/B/C) — il modello AI suggerisce e conferma.',
            'Evidenze fisiche: foto, schermate misure, documenti scansionati (oggi solo metadati, in produzione file su Blob).',
            'Audit run di origine + lotto + prodotto + fornitore (autodedotti dal contesto).',
          ],
          en: [
            'Finding title + description (free text or pulled from the checklist).',
            'Referenced VDA/IATF clause (e.g. VDA 6.5 §4.2).',
            'Severity proposed by the auditor (A/B/C) — the AI model suggests and confirms.',
            'Physical evidence: photos, measurement screenshots, scanned documents (today metadata only, in production files on Blob).',
            'Source audit run + lot + product + supplier (auto-derived from context).',
          ],
        }}
        buttons={{
          it: [
            '"← Indietro" → torna alla lista /findings.',
            'Card AI Suggestion (laterale) → mostra confidence; le azioni accept/reject sono in /rca o nella dashboard.',
            'Le card Evidence sono solo visualizzazione (l\'upload avviene durante l\'audit run).',
          ],
          en: [
            '"← Back" → back to /findings.',
            'AI Suggestion card (sidebar) → shows confidence; accept/reject lives in /rca or the dashboard.',
            'Evidence cards are display-only (upload happens during the audit run).',
          ],
        }}
        outputs={{
          it: 'Solo lettura del singolo finding e delle sue evidenze. Le mutazioni passano da actions/findings.ts (acceptClassifyFinding, closeFinding, linkToNc).',
          en: 'Read-only view of the single finding and its evidence. Mutations go through actions/findings.ts (acceptClassifyFinding, closeFinding, linkToNc).',
        }}
        toMakeOperational={{
          it: [
            'Aggiungere visualizzatore foto/PDF inline per ogni Evidence (oggi mostra solo titolo/hash).',
            'Bottone "Apri NC" che chiama linkToNc e crea automaticamente la non conformità collegata.',
            'Storico modifiche del finding (audit log delle azioni).',
          ],
          en: [
            'Add inline photo/PDF viewer for each Evidence (today shows only title/hash).',
            'An "Open NC" button calling linkToNc to auto-create the linked non-conformance.',
            'Change history for the finding (action audit log).',
          ],
        }}
        manualChecklist={[
          { it: 'Allegato fisico originale archiviato in DMS aziendale (oggi solo metadati nel DB).', en: 'Original physical attachment archived in corporate DMS (today only metadata in DB).' },
          { it: 'Notifica al responsabile prodotto inviata via email/Teams.', en: 'Product owner notified via email/Teams.' },
        ]}
      />

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 space-y-6">
          <section className="rounded-lg border border-border bg-bg-elevated p-5">
            <h2 className="label-caps mb-3 text-fg-subtle">{t('detail.description')}</h2>
            <p className="text-sm leading-relaxed text-fg-primary">
              {finding.description || '—'}
            </p>
          </section>

          <section className="rounded-lg border border-border bg-bg-elevated p-5">
            <h2 className="label-caps mb-3 text-fg-subtle">{t('detail.evidence')}</h2>
            {evidence.length === 0 ? (
              <p className="text-xs text-fg-subtle">{t('empty')}</p>
            ) : (
              <ul className="grid grid-cols-2 gap-3">
                {evidence.map((e: any) => (
                  <li
                    key={e.id}
                    className="rounded-sm border border-border-subtle bg-bg-surface p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="label-caps-2xs text-fg-subtle">
                        {e.kind || 'EVIDENCE'}
                      </span>
                      <span className="font-mono text-2xs text-fg-faint">
                        {(e.contentHash || e.hash || e.id).slice(0, 8)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-fg-primary">
                      {e.title || e.label || e.kind}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="col-span-4 space-y-3">
          <div className="space-y-3 rounded-lg border border-border bg-bg-elevated p-4">
            <StatRow label={t('detail.author')} value={finding.author?.name || '—'} />
            <StatRow label={t('detail.run')} value={`R-${finding.run.id.slice(0, 6).toUpperCase()}`} mono />
            <StatRow
              label={t('detail.created')}
              value={new Date(finding.createdAt).toISOString().slice(0, 16).replace('T', ' ')}
              mono
            />
            <StatRow
              label={t('detail.updated')}
              value={new Date(finding.updatedAt).toISOString().slice(0, 16).replace('T', ' ')}
              mono
            />
          </div>
          {finding.aiSuggested && (
            <div className="rounded-lg border border-accent-muted bg-accent-faint/10 p-4">
              <h3 className="label-caps mb-2 text-accent">AI Suggestion</h3>
              <p className="text-xs text-fg-muted">
                {t('detail.aiAssisted')} · confidence{' '}
                <span className="font-mono">
                  {finding.aiConfidence?.toFixed(2) ?? '—'}
                </span>
              </p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

function StatRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="label-caps-2xs text-fg-subtle">{label}</span>
      <span className={mono ? 'font-mono text-xs text-fg-primary' : 'text-xs text-fg-primary'}>
        {value}
      </span>
    </div>
  );
}
