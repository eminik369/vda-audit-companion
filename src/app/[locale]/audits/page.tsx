import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  listAuditPrograms,
  listAuditPlans,
  listAuditRuns,
} from '@/server/queries/audits';
import { ToolGuide } from '@/components/ui';
import { AuditsTabs } from './components/AuditsTabs';

export const metadata: Metadata = {
  title: 'Audits',
};

interface AuditsPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export default async function AuditsPage({
  params,
  searchParams,
}: AuditsPageProps) {
  const { locale } = await params;
  const { tab } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'audits' });

  const activeTab = tab === 'plans' ? 'plans' : tab === 'programs' ? 'programs' : 'runs';

  const [programs, plans, runs] = await Promise.all([
    listAuditPrograms(),
    listAuditPlans(),
    listAuditRuns(),
  ]);

  return (
    <section className="flex min-h-full flex-col">
      <header className="flex flex-col gap-1 border-b border-border px-6 py-6">
        <span className="label-caps-2xs text-fg-subtle">
          {locale === 'it' ? 'Sezione' : 'Section'} · audits
        </span>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">
          {t('title')}
        </h1>
        <p className="max-w-prose text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <div className="px-6 pt-4">
        <ToolGuide
          pageTitle={{ it: 'Audit · Programmi/Piani/Esecuzioni', en: 'Audits · Programs/Plans/Runs' }}
          whatItDoes={{
            it: 'Da qui pianifichi e tieni sotto controllo il ciclo audit. Tab "Programmi" = vista annuale per cliente OEM. Tab "Piani" = singoli audit pronti da eseguire. Tab "Esecuzioni" = audit in corso o conclusi. Click su una riga per aprire dettaglio o iniziare l\'audit sul campo.',
            en: 'This is where you plan and track the audit cycle. "Programs" tab = yearly view per OEM customer. "Plans" tab = individual audits ready to run. "Runs" tab = audits in progress or finished. Click a row to open the detail or start the on-site audit.',
          }}
          inputs={{
            it: [
              'Programma annuale di audit: lista cliente OEM × prodotto × frequenza (1×/anno, 1×/sem, ecc.).',
              'Per il piano: data prevista, lead auditor, audit team, scope (linea/processo), checklist VDA da usare.',
              'Per la run: lotto target, control plan in vigore, accesso allo stabilimento (badge, sicurezza).',
              'Se import da QMS aziendale (SAP QM): file XLSX o feed API con i programmi già definiti.',
            ],
            en: [
              'Yearly audit program: list of OEM customer × product × frequency (1×/yr, 2×/yr, …).',
              'For the plan: planned date, lead auditor, audit team, scope (line/process), VDA checklist to use.',
              'For the run: target lot, current control plan, plant access (badge, safety induction).',
              'If imported from corporate QMS (SAP QM): XLSX file or API feed with predefined programs.',
            ],
          }}
          buttons={{
            it: [
              'Tab Programmi/Piani/Esecuzioni → cambia la query string e ricarica con server action.',
              '"Nuovo piano" (componenti figli) → apre dialog NewAuditPlanDialog per creare un piano.',
              'Click su una riga Esecuzione → apre /audits/runs/{id}.',
            ],
            en: [
              'Programs/Plans/Runs tab → updates the query string and reloads via server action.',
              '"New plan" (child components) → opens NewAuditPlanDialog to create a plan.',
              'Click a Run row → opens /audits/runs/{id}.',
            ],
          }}
          outputs={{
            it: 'Un programma audit pronto da condividere col cliente OEM, piani assegnati al team con scadenze in calendario, run aperte sul campo. Lo stato passa SCHEDULED → IN_PROGRESS → REPORTED automaticamente man mano che procedi.',
            en: 'An audit program ready to share with the OEM customer, plans assigned to the team with calendar deadlines, runs opened on-site. State moves SCHEDULED → IN_PROGRESS → REPORTED automatically as you progress.',
          }}
          toMakeOperational={{
            it: [
              'Aggiungere notifica calendario ai responsabili (Google Calendar / Outlook) all\'apertura di un piano.',
              'Sincronizzare la lista programmi con il sistema QMS aziendale (es. SAP QM) tramite job notturno.',
              'Aggiungere ruolo-based permission: solo Quality Manager può creare un programma.',
            ],
            en: [
              'Add calendar notifications to owners (Google/Outlook) when a plan is opened.',
              'Sync the program list with the corporate QMS (e.g. SAP QM) via a nightly job.',
              'Role-based permission: only Quality Managers should create programs.',
            ],
          }}
        />
      </div>

      <AuditsTabs
        locale={locale}
        initialTab={activeTab}
        programs={programs}
        plans={plans}
        runs={runs}
      />
    </section>
  );
}
