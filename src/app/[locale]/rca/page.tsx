import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { listFindings } from '@/server/queries/findings';
import { ToolGuide } from '@/components/ui';
import { RcaWorkspace } from './RcaWorkspace';

export const metadata: Metadata = { title: 'RCA Assistant' };

export default async function RcaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'rca' });
  const rows = await listFindings({});
  const openFindings = rows.filter((f) => f.status === 'OPEN' || f.status === 'IN_CAPA');

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">{t('title')}</h1>
        <p className="text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'Root Cause Assistant (LLM simulato)', en: 'Root Cause Assistant (simulated LLM)' }}
        whatItDoes={{
          it: 'Selezioni un finding aperto e il tool propone 3-5 ipotesi di causa radice con spiegazione, evidenze pro/contro e likelihood. Mostra anche casi simili dal DB. Le ipotesi sono SIMULATE: vengono da una libreria di template VDA categorizzati (DIMENSIONAL, FUNCTIONAL, MATERIAL, ecc.) con jitter deterministico.',
          en: 'You pick an open finding and the tool proposes 3-5 root-cause hypotheses with explanation, supporting/conflicting evidence, and likelihood. Similar cases from DB are listed too. Hypotheses are SIMULATED: drawn from a categorised VDA template library (DIMENSIONAL, FUNCTIONAL, MATERIAL, …) with deterministic jitter.',
        }}
        inputs={{
          it: [
            'listFindings({}) filtrato a status OPEN o IN_CAPA.',
            'Selezione finding utente.',
            'suggestRootCause(findingId, locale) → libreria di template + RNG seedato dal findingId.',
          ],
          en: [
            'listFindings({}) filtered to status OPEN or IN_CAPA.',
            'User-selected finding.',
            'suggestRootCause(findingId, locale) → template library + seeded RNG keyed by findingId.',
          ],
        }}
        buttons={{
          it: [
            'Click su finding in lista → carica ipotesi RCA generate.',
            '"Save hypothesis" su una card → chiama saveRcaHypothesis e collega l\'ipotesi al finding.',
            'Le evidence chip sono cliccabili → aprono /findings/{id}.',
          ],
          en: [
            'Click a finding → loads its generated RCA hypotheses.',
            '"Save hypothesis" on a card → calls saveRcaHypothesis and links it to the finding.',
            'Evidence chips are clickable → open /findings/{id}.',
          ],
        }}
        outputs={{
          it: 'Ipotesi accettata salvata su Finding.rootCauseHypothesis (campo testo) + AiSuggestion log con kind=ROOT_CAUSE.',
          en: 'Accepted hypothesis stored on Finding.rootCauseHypothesis (text field) + AiSuggestion log with kind=ROOT_CAUSE.',
        }}
        toMakeOperational={{
          it: [
            'Sostituire suggestRootCause con chiamata LLM reale (Claude Sonnet 4.6 / GPT-4) via Vercel AI Gateway. Prompt: descrizione finding + clausola VDA + storico CAPA simili. Output: 3-5 ipotesi JSON strutturate.',
            'RAG: prima della chiamata LLM, recuperare via embeddings i finding storici simili per arricchire il context.',
            'Fine-tuning su dataset di RCA chiuse internamente (per parlare il linguaggio del cliente OEM e dei P-elements VDA 6.5).',
            'Feedback loop: track accept/reject delle ipotesi → ranking dei template + segnale per retraining.',
          ],
          en: [
            'Replace suggestRootCause with a real LLM call (Claude Sonnet 4.6 / GPT-4) via Vercel AI Gateway. Prompt: finding description + VDA clause + similar past CAPAs. Output: structured 3-5 JSON hypotheses.',
            'RAG: before the LLM call, fetch similar historical findings via embeddings to enrich context.',
            'Fine-tuning on internal closed-RCA dataset (to speak the OEM customer language and VDA 6.5 P-elements).',
            'Feedback loop: track accept/reject of hypotheses → re-rank templates + signal for retraining.',
          ],
        }}
      />

      <RcaWorkspace findings={openFindings} locale={locale} />
    </section>
  );
}
