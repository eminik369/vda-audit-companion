import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowUpRight, Clock, FileWarning, Gauge, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from '@/i18n/routing';
import {
  getKpis,
  getRecentAudits,
  getTopFindings,
  getCsrComplianceScore,
  getAiInsightsFeed,
} from '@/server/queries/dashboard';
import {
  AiSuggestionCard,
  EmptyState,
  KpiCard,
  RadialKpi,
  Skeleton,
  Sparkline,
  StatusBadge,
  StencilDivider,
  ToolGuide,
  type StatusBadgeTone,
} from '@/components/ui';
import { RecentAuditsTable } from './components/RecentAuditsTable';
import { TopFindingsTable } from './components/TopFindingsTable';

export const metadata: Metadata = {
  title: 'Dashboard',
  description:
    'Quality operations overview: KPIs, scheduled audits, non-conformances and AI insights.',
};

interface DashboardPageProps {
  params: Promise<{ locale: string }>;
}

function runStatusTone(status: string): StatusBadgeTone {
  switch (status) {
    case 'REPORTED':
    case 'SIGNED':
      return 'success';
    case 'IN_PROGRESS':
      return 'info';
    case 'CANCELLED':
      return 'danger';
    case 'SCHEDULED':
      return 'warning';
    default:
      return 'neutral';
  }
}

function suggestionKindLabel(kind: string): string {
  switch (kind) {
    case 'DEFECT_CLASS':
      return 'Defect classification';
    case 'ROOT_CAUSE':
      return 'Root cause hypothesis';
    case 'CSR_GAP':
      return 'CSR gap';
    case 'ANOMALY':
      return 'Anomaly signal';
    case 'DOC_CITATION':
      return 'Document citation';
    default:
      return kind;
  }
}

async function KpiRow({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  const [kpis, csr] = await Promise.all([getKpis(), getCsrComplianceScore()]);

  // Synthetic trend lines (deterministic based on current metrics).
  const prepSpark = [3.2, 2.9, 3.1, 2.6, 2.4, 2.2, 2.0];
  const coveragePct = Math.round(kpis.coverageScore * 100);
  const recurrencePct = kpis.openFindings > 0
    ? Math.min(100, Math.round((kpis.overdueAudits / Math.max(1, kpis.openFindings)) * 100))
    : 0;
  const csrPct = Math.round(csr.score * 100);
  const csrHealthy = csrPct >= 80;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-kpi-4">
      <KpiCard
        label={t('kpis.auditPrepTime')}
        value={
          <span>
            2.0<span className="text-lg text-fg-muted">h</span>
          </span>
        }
        accentBar
        trend={{ direction: 'down', value: '-0.4h', positive: true }}
        sublabel={t('kpis.deltaVsLastWeek')}
        sparkline={<Sparkline data={prepSpark} width={84} height={24} />}
      />
      <KpiCard
        label={t('kpis.evidenceCoverage')}
        value={
          <div className="flex items-center gap-3">
            <RadialKpi value={coveragePct} size={64} display={<span className="font-display text-sm">{coveragePct}%</span>} />
            <span className="font-display text-[32px] tabular-nums">{coveragePct}%</span>
          </div>
        }
        trend={{
          direction: coveragePct >= 70 ? 'up' : 'flat',
          value: `${coveragePct}/100`,
          positive: coveragePct >= 70,
        }}
        sublabel={t('kpis.evidenceCoverageHint')}
      />
      <KpiCard
        label={t('kpis.recurrenceRate')}
        value={<span>{recurrencePct}<span className="text-lg text-fg-muted">%</span></span>}
        trend={{
          direction: recurrencePct > 15 ? 'up' : 'down',
          value: `${recurrencePct}%`,
          positive: recurrencePct <= 15,
        }}
        sublabel={t('kpis.recurrenceRateHint')}
        sparkline={<Sparkline data={[12, 14, 10, 11, 9, recurrencePct]} width={84} height={24} />}
      />
      <KpiCard
        label={t('kpis.csrCompliance')}
        value={
          <div className="flex items-baseline gap-2">
            <span>{csrPct}<span className="text-lg text-fg-muted">%</span></span>
          </div>
        }
        trend={{
          direction: csrHealthy ? 'up' : 'down',
          value: csrHealthy ? 'COMPLIANT' : 'GAPS',
          positive: csrHealthy,
        }}
        sublabel={
          csr.openGaps > 0
            ? `${csr.openGaps} open · ${csr.totalCsrs} CSRs`
            : `${csr.totalCsrs} CSRs · all met`
        }
      />
    </div>
  );
}

function KpiRowSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-kpi-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="flex flex-col gap-3 rounded-lg border border-border bg-bg-elevated p-4"
        >
          <Skeleton variant="line" w="40%" />
          <Skeleton variant="line" h="36px" w="70%" />
          <Skeleton variant="line" w="30%" />
        </div>
      ))}
    </div>
  );
}

async function RecentAuditsSection({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  const tAudit = await getTranslations({ locale, namespace: 'audits' });
  const rows = await getRecentAudits(5);

  if (rows.length === 0) {
    return (
      <section className="surface p-6">
        <EmptyState
          icon={<Gauge />}
          title={t('empty.recentFindings')}
          compact
        />
      </section>
    );
  }

  return (
    <section className="flex flex-col">
      <header className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-fg-primary">
            {tAudit('tabs.runs')}
          </h2>
          <p className="text-xs text-fg-muted">{tAudit('subtitle')}</p>
        </div>
        <Link
          href="/audits?tab=runs"
          className="inline-flex items-center gap-1 text-xs text-accent transition-colors hover:text-accent-glow"
        >
          {tAudit('tabs.runs')}
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </header>
      <div className="surface overflow-hidden">
        <RecentAuditsTable locale={locale} rows={rows} />
      </div>
    </section>
  );
}

async function TopFindingsSection({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'findings' });
  const rows = await getTopFindings(6);

  if (rows.length === 0) {
    return (
      <section className="surface p-6">
        <EmptyState icon={<FileWarning />} title={t('empty')} compact />
      </section>
    );
  }

  return (
    <section className="flex flex-col">
      <header className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-fg-primary">
            {t('title')}
          </h2>
          <p className="text-xs text-fg-muted">{t('subtitle')}</p>
        </div>
        <Link
          href="/findings"
          className="inline-flex items-center gap-1 text-xs text-accent transition-colors hover:text-accent-glow"
        >
          {t('title')}
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </header>
      <div className="surface overflow-hidden">
        <TopFindingsTable locale={locale} rows={rows} />
      </div>
    </section>
  );
}

async function AiInsightsSection({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  const tCopilot = await getTranslations({ locale, namespace: 'copilot' });
  const rows = await getAiInsightsFeed(6);

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={<Sparkles />}
        title={t('empty.aiInsights')}
        compact
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {rows.map((row) => (
        <AiSuggestionCard
          key={row.id}
          label={tCopilot('aiSuggestion')}
          title={suggestionKindLabel(row.kind)}
          explanation={row.rationale ?? '—'}
          confidence={row.confidence}
          status={row.accepted === true ? 'accepted' : row.accepted === false ? 'rejected' : 'pending'}
          evidence={[{ id: row.id, label: row.subjectType }]}
        />
      ))}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="surface flex flex-col gap-2 p-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} variant="row" />
      ))}
    </div>
  );
}

function AiFeedSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-lg border border-border bg-bg-elevated p-4">
          <Skeleton variant="line" w="40%" />
          <div className="mt-2">
            <Skeleton variant="line" />
          </div>
          <div className="mt-1">
            <Skeleton variant="line" w="70%" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'dashboard' });

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <div className="bg-grid-hud -mx-6 -mt-6 border-b border-border px-6 py-6">
        <div className="flex flex-col gap-1">
          <span className="label-caps-2xs text-fg-subtle">
            {locale === 'it' ? 'Vista' : 'View'} · dashboard
          </span>
          <h1 className="font-display text-2xl font-semibold text-fg-primary">
            {t('title')}
          </h1>
          <p className="max-w-prose text-sm text-fg-muted">{t('subtitle')}</p>
        </div>
        <div className="mt-6">
          <Suspense fallback={<KpiRowSkeleton />}>
            <KpiRow locale={locale} />
          </Suspense>
        </div>
      </div>

      <ToolGuide
        pageTitle={{ it: 'Cruscotto', en: 'Dashboard' }}
        whatItDoes={{
          it: 'È la pagina di apertura mattutina. In 5 secondi vedi: quanti audit sono in corso, quanti rilievi aperti, copertura CSR e il feed di suggerimenti AI da revisionare. Da qui clicchi per andare a fare l\'azione (aprire un finding, andare a un run, accettare un suggerimento).',
          en: 'The morning landing page. In 5 seconds you see: how many audits are running, how many open findings, CSR coverage, and the AI-suggestions feed to review. From here you click through to act (open a finding, jump to a run, accept a suggestion).',
        }}
        inputs={{
          it: [
            'Filtro temporale (default last 30 giorni; range custom dal calendario).',
            'Ruolo dell\'utente loggato: Auditor / Quality Manager / Supplier Dev → modula i KPI mostrati.',
            'Stabilimento o linea selezionata (multi-plant).',
            'Soglie di alert configurate (es. recurrence > 15%, CSR coverage < 80%) per colorare i KPI.',
          ],
          en: [
            'Time-range filter (default last 30 days; custom range from the date picker).',
            'Logged-in user role: Auditor / Quality Manager / Supplier Dev → drives which KPIs surface.',
            'Selected plant or line (multi-plant context).',
            'Configured alert thresholds (e.g. recurrence > 15%, CSR coverage < 80%) used to colour the KPIs.',
          ],
        }}
        buttons={{
          it: [
            'Click su una card audit → apre /audits/runs/{id} con dettaglio checklist e rilievi.',
            'Click su una card finding → apre /findings/{id}.',
            '"AI insights" è solo lettura: i suggerimenti vengono generati altrove (Vision, Anomaly, RCA, Copilot) e qui sono aggregati.',
          ],
          en: [
            'Click an audit card → opens /audits/runs/{id} with checklist + findings detail.',
            'Click a finding card → opens /findings/{id}.',
            '"AI insights" is read-only here: suggestions are generated elsewhere (Vision, Anomaly, RCA, Copilot) and aggregated on this page.',
          ],
        }}
        outputs={{
          it: 'Tu non scrivi nulla qui: la dashboard è una vista. L\'output utile è il triage delle priorità del giorno (cosa aprire prima) e il riconoscimento immediato di alert rossi su KPI critici.',
          en: 'You do not write anything here: the dashboard is a view. The useful output is the day\'s priority triage (what to open first) and instant recognition of red alerts on critical KPIs.',
        }}
        toMakeOperational={{
          it: [
            'Collegare i KPI a metriche reali (tempo medio prep audit dai timestamp run, copertura evidenze dalla tabella Evidence, etc.).',
            'Aggiungere refresh automatico (polling o React Server Component refetch) ogni 60s.',
            'Personalizzare i KPI per ruolo (auditor / quality manager / supplier dev) leggendo il ruolo da getCurrentUser().',
          ],
          en: [
            'Wire KPIs to real metrics (avg audit prep time from run timestamps, evidence coverage from Evidence table, etc.).',
            'Add auto-refresh (polling or RSC refetch) every 60s.',
            'Personalize KPIs by role (auditor / quality manager / supplier dev) using getCurrentUser().',
          ],
        }}
      />

      <StencilDivider label={t('sections.recentFindings')} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-8">
          <Suspense fallback={<TableSkeleton />}>
            <RecentAuditsSection locale={locale} />
          </Suspense>
          <Suspense fallback={<TableSkeleton />}>
            <TopFindingsSection locale={locale} />
          </Suspense>
        </div>
        <aside className="flex flex-col gap-4 lg:col-span-4">
          <header className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-fg-primary">
              {t('sections.aiInsights')}
            </h2>
            <span className="label-caps-2xs text-fg-subtle">AI</span>
          </header>
          <Suspense fallback={<AiFeedSkeleton />}>
            <AiInsightsSection locale={locale} />
          </Suspense>
          <StencilDivider label={t('sections.upcomingAudits')} />
          <div className="flex flex-col gap-2">
            <Suspense
              fallback={
                <>
                  <Skeleton variant="row" />
                  <Skeleton variant="row" />
                </>
              }
            >
              <UpcomingAuditsList locale={locale} />
            </Suspense>
          </div>
        </aside>
      </div>
    </section>
  );
}

async function UpcomingAuditsList({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  const rows = await getRecentAudits(4);
  if (rows.length === 0) {
    return <EmptyState icon={<Clock />} title={t('empty.upcomingAudits')} compact />;
  }
  return (
    <ul className="flex flex-col divide-y divide-border-subtle overflow-hidden rounded-sm border border-border bg-bg-elevated">
      {rows.map((r) => (
        <li key={r.id}>
          <Link
            href={`/audits/runs/${r.id}`}
            className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-bg-hover"
          >
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium text-fg-primary">
                {r.product}
              </div>
              <div className="mt-0.5 font-mono text-2xs text-fg-subtle">
                {r.partNumber} · {r.leadAuditor}
              </div>
            </div>
            <StatusBadge tone={runStatusTone(r.status)} label={r.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

