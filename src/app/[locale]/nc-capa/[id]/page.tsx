import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getNcWith8D } from '@/server/queries/nc-capa';
import { SeverityChip } from '@/components/ui/SeverityChip';
import { ClauseChip } from '@/components/ui/ClauseChip';
import { StatusBadge, type StatusBadgeTone } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { StencilDivider } from '@/components/ui/StencilDivider';
import { ToolGuide } from '@/components/ui';
import { ArrowLeft, CheckCircle2, Clock, Circle } from 'lucide-react';
import { StepAction } from './StepAction';

export const metadata: Metadata = { title: 'NC 8D' };

function stepIcon(status: string) {
  if (status === 'DONE' || status === 'COMPLETED')
    return <CheckCircle2 className="h-4 w-4 text-status-success" />;
  if (status === 'IN_PROGRESS')
    return <Clock className="h-4 w-4 text-accent" />;
  return <Circle className="h-4 w-4 text-fg-faint" />;
}

function ncTone(s: string): StatusBadgeTone {
  if (s === 'CLOSED') return 'success';
  if (s === 'CAPA_VERIFIED') return 'info';
  if (s === 'ESCALATED' || s === 'BREACHED') return 'danger';
  return 'warning';
}

export default async function NcDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const nc = await getNcWith8D(id);
  if (!nc) notFound();
  const t = await getTranslations({ locale, namespace: 'ncCapa' });
  const steps = nc.capa?.steps ?? [];
  const doneCount = steps.filter(
    (s) => s.status === 'DONE' || s.status === 'COMPLETED',
  ).length;
  const progress = steps.length > 0 ? Math.round((doneCount / 8) * 100) : 0;

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <Link
        href="/nc-capa"
        className="inline-flex w-fit items-center gap-1 text-xs text-fg-muted hover:text-accent"
      >
        <ArrowLeft className="h-3 w-3" /> {t('back')}
      </Link>

      <header className="flex flex-wrap items-center gap-4">
        <span className="font-mono text-lg tabular-nums text-fg-primary">
          {nc.ncNumber}
        </span>
        <SeverityChip
          severity={(nc.classification || 'C') as 'A' | 'B' | 'C'}
          showLabel
        />
        <StatusBadge tone={ncTone(nc.status)} label={nc.status} />
        {nc.finding?.clauseRef && <ClauseChip refText={nc.finding.clauseRef} />}
        {nc.escalated && (
          <StatusBadge tone="danger" label="ESCALATED" />
        )}
      </header>

      <div>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">
          {nc.finding?.title}
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          <span className="font-mono text-xs">{nc.finding?.productPart}</span>
          {nc.owner && <> · {nc.owner.name}</>}
        </p>
      </div>

      <ToolGuide
        pageTitle={{ it: 'NC · Workflow 8D', en: 'NC · 8D Workflow' }}
        whatItDoes={{
          it: 'Pagina della singola non conformità con il workflow 8D step D1..D8: titolo, descrizione, owner e scadenza per ogni step. Barra di progresso step completati su 8.',
          en: 'Single non-conformance page with the 8D workflow steps D1..D8: title, description, owner and due date per step. Progress bar of completed steps out of 8.',
        }}
        inputs={{
          it: [
            'D1 — Team 8D: nomi e ruoli (process eng, quality, supplier rep).',
            'D2 — Descrizione problema: 5W2H (cosa, dove, quando, chi, perché, come, quanto).',
            'D3 — Azioni di contenimento: foto barriera, lotti bloccati, scarti.',
            'D4 — Causa radice: 5 perché / Ishikawa / FTA — output della pagina /rca.',
            'D5/D6 — Action plan permanente: chi, cosa, entro quando, evidenze implementazione.',
            'D7 — Lessons learned: aggiornamento control plan, FMEA, work instruction.',
            'D8 — Verifica efficacia: dati di campo (es. zero ricorrenze su 90 giorni).',
          ],
          en: [
            'D1 — 8D team: names and roles (process eng, quality, supplier rep).',
            'D2 — Problem description: 5W2H (what, where, when, who, why, how, how much).',
            'D3 — Containment: barrier photos, blocked lots, scrap.',
            'D4 — Root cause: 5 whys / Ishikawa / FTA — output of the /rca page.',
            'D5/D6 — Permanent action plan: who, what, by when, implementation evidence.',
            'D7 — Lessons learned: control plan, FMEA, work instruction updates.',
            'D8 — Effectiveness verification: field data (e.g. zero recurrences over 90 days).',
          ],
        }}
        buttons={{
          it: [
            '"← Indietro" → torna al kanban /nc-capa.',
            'Bottone su ogni step (StepAction) → avanza lo stato (PENDING → IN_PROGRESS → DONE) chiamando completeCapaStep.',
            'Quando tutti gli 8 step sono DONE, lo stato della NC passa a CAPA_VERIFIED tramite verifyEffectiveness.',
          ],
          en: [
            '"← Back" → back to the /nc-capa kanban.',
            'Per-step button (StepAction) → moves state (PENDING → IN_PROGRESS → DONE) via completeCapaStep.',
            'When all 8 steps are DONE, the NC moves to CAPA_VERIFIED via verifyEffectiveness.',
          ],
        }}
        outputs={{
          it: 'Aggiornamento CapaStep.status, Capa.completedAt, Nc.status. Audit log automatico per ogni transizione.',
          en: 'CapaStep.status, Capa.completedAt, Nc.status are updated. Automatic audit log on each transition.',
        }}
        toMakeOperational={{
          it: [
            'Allegati per step (foto contenimento per D3, evidenze causa radice per D4).',
            'Notifica automatica al prossimo owner quando lo step precedente passa a DONE.',
            'Verifica efficacia D8 con metrica reale (es. zero ricorrenze nei successivi 90 giorni) — oggi è manuale.',
          ],
          en: [
            'Per-step attachments (containment photos for D3, root-cause evidence for D4).',
            'Auto-notify next owner when the previous step is set to DONE.',
            'D8 effectiveness verification with a real metric (e.g. zero recurrences in next 90 days) — today it is manual.',
          ],
        }}
        manualChecklist={[
          { it: 'Riunione 8D registrata in calendario aziendale e verbale firmato.', en: 'Recorded 8D meeting in corporate calendar and signed minutes.' },
          { it: 'Comunicazione cliente OEM sull\'apertura NC (email/portale fornitori).', en: 'OEM customer notified about the NC opening (email/supplier portal).' },
        ]}
      />

      <div className="rounded-lg border border-border bg-bg-elevated p-4">
        <div className="flex items-center justify-between">
          <span className="label-caps text-fg-subtle">{t('progress')}</span>
          <span className="font-mono text-xs tabular-nums text-fg-primary">
            {doneCount}/8 · {progress}%
          </span>
        </div>
        <div className="mt-3">
          <ProgressBar value={progress} />
        </div>
      </div>

      <StencilDivider label="8D WORKFLOW" />

      <ol className="space-y-3">
        {Array.from({ length: 8 }, (_, i) => i + 1).map((stepNum) => {
          const step = steps.find((s) => s.step === stepNum);
          const stepTitle = t(`stepNames.D${stepNum}`);
          const stepDesc = t(`stepDescriptions.D${stepNum}`);
          return (
            <li
              key={stepNum}
              className={`rounded-lg border bg-bg-elevated p-4 ${
                step?.status === 'DONE' || step?.status === 'COMPLETED'
                  ? 'border-status-success/30'
                  : step?.status === 'IN_PROGRESS'
                    ? 'border-accent-muted'
                    : 'border-border'
              }`}
            >
              <header className="flex items-center gap-3">
                {stepIcon(step?.status ?? 'PENDING')}
                <span className="font-mono text-xs tabular-nums text-fg-muted">
                  D{stepNum}
                </span>
                <span className="font-display text-base text-fg-primary">
                  {step?.title || stepTitle}
                </span>
                <span className="ml-auto font-mono text-2xs text-fg-subtle">
                  {step?.dueAt
                    ? new Date(step.dueAt).toISOString().slice(0, 10)
                    : '—'}
                </span>
                {step?.id && (
                  <StepAction
                    stepId={step.id}
                    stepNum={stepNum}
                    status={step.status}
                  />
                )}
              </header>
              <p className="mt-2 text-xs text-fg-muted">
                {step?.description || stepDesc}
              </p>
              {step?.owner && (
                <div className="mt-2 flex items-center gap-2 font-mono text-2xs text-fg-subtle">
                  <span className="label-caps-2xs">OWNER</span>
                  <span>{step.owner.name}</span>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {nc.containment && (
        <section className="rounded-lg border border-border bg-bg-elevated p-5">
          <h2 className="label-caps mb-3 text-fg-subtle">{t('containment')}</h2>
          <p className="text-sm text-fg-primary">{nc.containment}</p>
        </section>
      )}
    </section>
  );
}
