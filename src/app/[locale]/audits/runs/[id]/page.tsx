import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getAuditRun, getAuditRunChecklist } from '@/server/queries/audits';
import { SeverityChip } from '@/components/ui/SeverityChip';
import { ClauseChip } from '@/components/ui/ClauseChip';
import { StatusBadge, type StatusBadgeTone } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { StencilDivider } from '@/components/ui/StencilDivider';
import { ToolGuide } from '@/components/ui';
import { ArrowLeft, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';

export const metadata: Metadata = { title: 'Audit Run' };

function runTone(s: string): StatusBadgeTone {
  if (s === 'COMPLETED' || s === 'REPORTED' || s === 'SIGNED') return 'success';
  if (s === 'IN_PROGRESS') return 'info';
  if (s === 'CANCELLED') return 'danger';
  if (s === 'SCHEDULED') return 'warning';
  return 'neutral';
}

function responseIcon(r: string | null) {
  if (r === 'PASS')
    return <CheckCircle2 className="h-4 w-4 text-status-success" />;
  if (r === 'FAIL')
    return <XCircle className="h-4 w-4 text-status-danger" />;
  if (r === 'NA')
    return <MinusCircle className="h-4 w-4 text-fg-subtle" />;
  return <MinusCircle className="h-4 w-4 text-fg-faint" />;
}

export default async function AuditRunPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [run, checklist] = await Promise.all([
    getAuditRun(id),
    getAuditRunChecklist(id),
  ]);
  if (!run) notFound();
  const t = await getTranslations({ locale, namespace: 'audits' });
  const completed = checklist.filter(
    (i: any) => i.response && i.response !== 'PENDING',
  ).length;
  const progress =
    checklist.length > 0
      ? Math.round((completed / checklist.length) * 100)
      : 0;

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <Link
        href="/audits"
        className="inline-flex w-fit items-center gap-1 text-xs text-fg-muted hover:text-accent"
      >
        <ArrowLeft className="h-3 w-3" /> {t('back')}
      </Link>

      <header className="flex flex-wrap items-center gap-4">
        <span className="font-mono text-lg tabular-nums text-fg-primary">
          R-{run.id.slice(0, 6).toUpperCase()}
        </span>
        <StatusBadge tone={runTone(run.status)} label={run.status} />
        {run.overallResult && (
          <StatusBadge tone={runTone(run.overallResult)} label={run.overallResult} />
        )}
        {run.riskScore !== null && run.riskScore !== undefined && (
          <span className="font-mono text-xs text-fg-muted">
            risk {run.riskScore}/100
          </span>
        )}
      </header>

      <div>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">
          {run.product.partNumber}
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          {run.product.family} · {run.product.customer}
          {run.startedAt && (
            <>
              {' · '}
              <span className="font-mono text-xs">
                {new Date(run.startedAt).toISOString().slice(0, 10)}
              </span>
            </>
          )}
        </p>
      </div>

      <ToolGuide
        pageTitle={{ it: 'Audit Run · Esecuzione', en: 'Audit Run · Execution' }}
        whatItDoes={{
          it: 'È la schermata che usi sul tablet in stabilimento durante l\'audit. Scorri la checklist, per ogni domanda metti PASS / FAIL / NA, allegasi le foto e scrivi il commento. Quando metti FAIL si apre subito un Finding. La barra in alto ti dice a che punto sei (es. 18/40 risposte).',
          en: 'This is the screen you use on the tablet on the shop floor during an audit. You go through the checklist, for each question pick PASS / FAIL / NA, attach photos and add a comment. Setting FAIL immediately opens a Finding. The top bar shows your progress (e.g. 18/40 responses).',
        }}
        inputs={{
          it: [
            'Lotto target dell\'audit, control plan in vigore, checklist VDA del template scelto.',
            'Risposte dell\'auditor: PASS/FAIL/NA per ogni domanda.',
            'Foto di evidenza scattate dal tablet (oggi placeholder).',
            'Commenti dell\'auditor in linguaggio naturale.',
            'Eventuali misure dimensionali da inserire manualmente (oggi a mano, in produzione lette da CMM/MES).',
          ],
          en: [
            'Audit target lot, current control plan, VDA checklist from the chosen template.',
            'Auditor responses: PASS/FAIL/NA per question.',
            'Evidence photos captured from the tablet (placeholder today).',
            'Auditor comments in free text.',
            'Optional dimensional measurements entered manually (today by hand, in production read from CMM/MES).',
          ],
        }}
        buttons={{
          it: [
            '"← Indietro" → torna alla lista /audits.',
            'Per ogni item checklist → bottone PASS/FAIL/NA (in componenti figli) che aggiorna la response.',
            'Quando si imposta FAIL → si apre dialog per creare un Finding collegato (createFinding).',
            'Click su Finding nella sidebar → apre /findings/{id}.',
          ],
          en: [
            '"← Back" → back to /audits.',
            'For each checklist item → PASS/FAIL/NA button (in child components) updating the response.',
            'Setting FAIL → opens a dialog to create a linked Finding (createFinding).',
            'Click a Finding in the sidebar → opens /findings/{id}.',
          ],
        }}
        outputs={{
          it: 'Audit completato con risultato globale (PASS/FAIL/CONDITIONAL) e risk score, lista di finding aperti pronti per la NC-CAPA, evidenze fotografiche associate. Da qui parte la generazione del report (Reports & Pacchetti).',
          en: 'Completed audit with overall result (PASS/FAIL/CONDITIONAL) and risk score, list of open findings ready for NC-CAPA, photo evidence linked. From here the report package generation starts (Reports & Packages).',
        }}
        toMakeOperational={{
          it: [
            'Modalità offline (PWA + IndexedDB) per audit in stabilimento senza WiFi affidabile, sync al ritorno online.',
            'Scatto foto evidenza in-line: input file → upload Vercel Blob → lega l\'Evidence al checklist item.',
            'Voice-to-text per commenti checklist (Web Speech API o servizio cloud).',
            'Firma elettronica auditor + auditee al completamento (DocuSign / signature pad).',
          ],
          en: [
            'Offline mode (PWA + IndexedDB) for shop-floor audits without reliable WiFi, sync when back online.',
            'Inline evidence photo capture: file input → upload to Vercel Blob → link Evidence to the checklist item.',
            'Voice-to-text for checklist comments (Web Speech API or cloud service).',
            'Electronic signature by auditor + auditee on completion (DocuSign / signature pad).',
          ],
        }}
        manualChecklist={[
          { it: 'Riunione kickoff fatta con auditee e management linea.', en: 'Kickoff meeting held with auditee and line management.' },
          { it: 'Foto/video evidenza salvate sul cloud aziendale.', en: 'Photo/video evidence saved on corporate cloud.' },
          { it: 'Firma di chiusura raccolta dall\'auditee.', en: 'Auditee closure signature collected.' },
        ]}
      />

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 space-y-4">
          <div className="rounded-lg border border-border bg-bg-elevated p-4">
            <div className="flex items-center justify-between">
              <span className="label-caps text-fg-subtle">{t('checklist.progress')}</span>
              <span className="font-mono text-xs tabular-nums text-fg-primary">
                {completed}/{checklist.length} · {progress}%
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar value={progress} />
            </div>
          </div>

          <StencilDivider label={t('checklist.title')} />

          <ul className="space-y-2">
            {checklist.map((item: any) => (
              <li
                key={item.id}
                className={`rounded-lg border bg-bg-elevated p-4 ${
                  item.response === 'FAIL'
                    ? 'border-defect-a/40'
                    : item.response === 'PASS'
                      ? 'border-status-success/30'
                      : 'border-border'
                }`}
                style={{
                  boxShadow:
                    item.response === 'FAIL'
                      ? 'inset 2px 0 0 hsl(355 78% 48%)'
                      : item.response === 'PASS'
                        ? 'inset 2px 0 0 hsl(145 55% 45%)'
                        : 'inset 2px 0 0 hsl(220 10% 26%)',
                }}
              >
                <div className="flex items-center gap-3">
                  {responseIcon(item.response)}
                  <ClauseChip refText={item.clauseRef || '—'} />
                  <span className="label-caps-2xs text-fg-subtle">
                    {item.category}
                  </span>
                  {item.severity && ['A', 'B', 'C'].includes(item.severity) && (
                    <SeverityChip severity={item.severity as 'A' | 'B' | 'C'} />
                  )}
                  {item.response && (
                    <span className="ml-auto font-mono text-2xs text-fg-muted">
                      {item.response}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-fg-primary">
                  {item.question}
                </p>
                {item.comment && (
                  <p className="mt-1 text-xs text-fg-muted">{item.comment}</p>
                )}
              </li>
            ))}
            {checklist.length === 0 && (
              <li className="rounded-lg border border-border bg-bg-elevated p-6 text-center text-xs text-fg-subtle">
                {t('checklist.empty')}
              </li>
            )}
          </ul>
        </div>

        <aside className="col-span-4 space-y-4">
          <div className="space-y-3 rounded-lg border border-border bg-bg-elevated p-4">
            <h3 className="label-caps text-fg-subtle">{t('summary')}</h3>
            {run.summary ? (
              <p className="text-xs text-fg-primary">{run.summary}</p>
            ) : (
              <p className="text-xs text-fg-subtle">—</p>
            )}
          </div>

          {run.product.controlPlan && (
            <div className="space-y-2 rounded-lg border border-border bg-bg-elevated p-4">
              <h3 className="label-caps text-fg-subtle">{t('controlPlan')}</h3>
              <p className="text-xs text-fg-primary">
                {run.product.controlPlan.title}
              </p>
              <div className="flex items-center gap-2 font-mono text-2xs text-fg-muted">
                <span>{run.product.controlPlan.reference}</span>
                <span>·</span>
                <span>v{run.product.controlPlan.version}</span>
              </div>
            </div>
          )}

          {run.findings && run.findings.length > 0 && (
            <div className="space-y-2 rounded-lg border border-border bg-bg-elevated p-4">
              <h3 className="label-caps text-fg-subtle">{t('findings')}</h3>
              <ul className="space-y-1">
                {run.findings.slice(0, 6).map((f: any) => (
                  <li
                    key={f.id}
                    className="flex items-center justify-between gap-2 rounded-sm border border-border-subtle bg-bg-sunken px-2 py-1"
                  >
                    <SeverityChip
                      severity={(['A', 'B', 'C'].includes(f.classification) ? f.classification : 'C') as 'A' | 'B' | 'C'}
                    />
                    <span className="flex-1 truncate text-xs text-fg-primary">
                      {f.title}
                    </span>
                    <Link
                      href={`/findings/${f.id}`}
                      className="font-mono text-2xs text-accent hover:text-accent-glow"
                    >
                      →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
