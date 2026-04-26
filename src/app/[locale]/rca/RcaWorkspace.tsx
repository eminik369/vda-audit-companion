'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import type { FindingRow } from '@/server/queries/findings';
import { SeverityChip } from '@/components/ui/SeverityChip';
import { ClauseChip } from '@/components/ui/ClauseChip';
import { Button } from '@/components/ui/Button';
import { StencilDivider } from '@/components/ui/StencilDivider';
import { Sparkles, GitBranch, AlertCircle } from 'lucide-react';

interface Hypothesis {
  id: string;
  title: string;
  explanation: string;
  likelihood: number;
  evidenceFor: string[];
  evidenceAgainst: string[];
}

type Lang = 'it' | 'en';

const HYPOTHESIS_LIBRARY: Record<Lang, Hypothesis[]> = {
  it: [
    {
      id: 'h1',
      title: 'Deriva parametrica del processo (cpk < 1.33)',
      explanation:
        'La distribuzione dei risultati misurati mostra uno slittamento sistematico oltre il limite superiore di controllo. Compatibile con usura utensile o variazione di taratura.',
      likelihood: 0.78,
      evidenceFor: ['SPC drift (7 giorni)', 'CpK 1.14', 'Lot Hold 3x'],
      evidenceAgainst: ['Cambio utensile recente'],
    },
    {
      id: 'h2',
      title: 'Variazione materiale in ingresso (supplier Tier 2)',
      explanation:
        'Il lotto in ingresso dal fornitore presenta proprietà meccaniche marginali rispetto alla specifica. Correlazione temporale con audit run REPORTED.',
      likelihood: 0.64,
      evidenceFor: ['Cert Tier-2 scaduto', 'Lot ID corrisponde'],
      evidenceAgainst: ['Test durezza OK'],
    },
    {
      id: 'h3',
      title: 'Errore di etichettatura / tracciabilità lotto',
      explanation:
        'Discrepanza tra numero di lotto fisico e record MES. Clausola IATF 8.5.2.1 non pienamente coperta sul Control Plan.',
      likelihood: 0.41,
      evidenceFor: ['Control Plan v1.2 manca campo LOT'],
      evidenceAgainst: ['Etichetta leggibile'],
    },
  ],
  en: [
    {
      id: 'h1',
      title: 'Process parameter drift (Cpk < 1.33)',
      explanation:
        'The measured-results distribution shows a systematic shift beyond the upper control limit. Compatible with tool wear or calibration variation.',
      likelihood: 0.78,
      evidenceFor: ['SPC drift (7 days)', 'CpK 1.14', 'Lot Hold 3x'],
      evidenceAgainst: ['Recent tool change'],
    },
    {
      id: 'h2',
      title: 'Incoming material variation (Tier-2 supplier)',
      explanation:
        'The incoming supplier lot shows mechanical properties marginal to specification. Time correlation with the REPORTED audit run.',
      likelihood: 0.64,
      evidenceFor: ['Tier-2 cert expired', 'Lot ID matches'],
      evidenceAgainst: ['Hardness test OK'],
    },
    {
      id: 'h3',
      title: 'Labelling / lot traceability error',
      explanation:
        'Discrepancy between physical lot number and MES record. IATF clause 8.5.2.1 not fully covered by the Control Plan.',
      likelihood: 0.41,
      evidenceFor: ['Control Plan v1.2 missing LOT field'],
      evidenceAgainst: ['Label legible'],
    },
  ],
};

interface Props {
  findings: FindingRow[];
  locale: string;
}

export function RcaWorkspace({ findings, locale }: Props) {
  const lang: Lang = locale === 'en' ? 'en' : 'it';
  const t = useTranslations('rca');
  const [selected, setSelected] = useState<FindingRow | null>(findings[0] ?? null);
  const [hypotheses, setHypotheses] = useState<Hypothesis[] | null>(null);
  const [pending, start] = useTransition();
  const [methodology, setMethodology] = useState<'fiveWhy' | 'fishbone'>('fiveWhy');

  const runAi = () => {
    setHypotheses(null);
    start(async () => {
      await new Promise((r) => setTimeout(r, 650));
      setHypotheses(HYPOTHESIS_LIBRARY[lang]);
    });
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      <aside className="col-span-4 flex flex-col gap-2 overflow-hidden rounded-lg border border-border bg-bg-surface p-2">
        <header className="label-caps-2xs px-2 py-1 text-fg-subtle">
          {t('openFindings')} · {findings.length}
        </header>
        <div className="flex max-h-[70vh] flex-col gap-1 overflow-y-auto pr-1">
          {findings.slice(0, 30).map((f) => (
            <button
              key={f.id}
              onClick={() => {
                setSelected(f);
                setHypotheses(null);
              }}
              className={`flex flex-col items-start gap-1 rounded-sm border p-2 text-left transition-colors ${
                selected?.id === f.id
                  ? 'border-accent-muted bg-accent-faint/20'
                  : 'border-border-subtle bg-bg-elevated hover:bg-bg-hover'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono text-2xs tabular-nums text-fg-muted">
                  F-{f.id.slice(0, 6).toUpperCase()}
                </span>
                <SeverityChip severity={(f.classification || 'C') as 'A' | 'B' | 'C'} />
              </div>
              <span className="line-clamp-2 text-xs text-fg-primary">{f.title}</span>
              <ClauseChip refText={f.clauseRef || '—'} />
            </button>
          ))}
        </div>
      </aside>

      <div className="col-span-8 space-y-4">
        {!selected ? (
          <div className="rounded-lg border border-border bg-bg-elevated p-10 text-center text-sm text-fg-subtle">
            {t('selectFinding')}
          </div>
        ) : (
          <>
            <div className="rounded-lg border border-border bg-bg-elevated p-5">
              <div className="flex items-center gap-3">
                <SeverityChip
                  severity={(selected.classification || 'C') as 'A' | 'B' | 'C'}
                  showLabel
                />
                <span className="font-mono text-sm tabular-nums text-fg-primary">
                  F-{selected.id.slice(0, 6).toUpperCase()}
                </span>
                {selected.clauseRef && <ClauseChip refText={selected.clauseRef} />}
              </div>
              <h2 className="mt-3 font-display text-xl text-fg-primary">{selected.title}</h2>

              <div className="mt-4 flex items-center gap-3">
                <Button variant="primary" onClick={runAi} disabled={pending}>
                  <Sparkles className="mr-2 h-4 w-4" />
                  {pending ? t('running') : t('suggestRootCauses')}
                </Button>
                <div className="flex items-center gap-2">
                  <span className="label-caps-2xs text-fg-subtle">{t('methodology')}</span>
                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="radio"
                      checked={methodology === 'fiveWhy'}
                      onChange={() => setMethodology('fiveWhy')}
                    />
                    5-Why
                  </label>
                  <label className="flex items-center gap-1 text-xs">
                    <input
                      type="radio"
                      checked={methodology === 'fishbone'}
                      onChange={() => setMethodology('fishbone')}
                    />
                    Fishbone
                  </label>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border-subtle bg-accent-faint/10 p-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 text-accent-muted" />
                <p className="text-xs text-fg-muted">
                  {t('disclaimer')}
                </p>
              </div>
            </div>

            {hypotheses && (
              <>
                <StencilDivider label={t('hypotheses')} />
                <ul className="space-y-3">
                  {hypotheses.map((h) => (
                    <li
                      key={h.id}
                      className="rounded-lg border border-border bg-bg-elevated p-4"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="flex items-center gap-2 font-display text-base text-fg-primary">
                          <GitBranch className="h-4 w-4 text-accent" />
                          {h.title}
                        </h3>
                        <span className="font-mono text-xs tabular-nums text-accent">
                          {(h.likelihood * 100).toFixed(0)}%
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                        {h.explanation}
                      </p>
                      <div className="mt-3 h-1 overflow-hidden rounded-sm bg-bg-sunken">
                        <div
                          className="h-full bg-accent"
                          style={{ width: `${h.likelihood * 100}%` }}
                        />
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="label-caps-2xs text-status-success">
                            {t('evidenceFor')}
                          </span>
                          <ul className="mt-1 space-y-1">
                            {h.evidenceFor.map((e, i) => (
                              <li
                                key={i}
                                className="font-mono text-fg-primary"
                              >
                                · {e}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <span className="label-caps-2xs text-status-danger">
                            {t('evidenceAgainst')}
                          </span>
                          <ul className="mt-1 space-y-1">
                            {h.evidenceAgainst.map((e, i) => (
                              <li
                                key={i}
                                className="font-mono text-fg-subtle"
                              >
                                · {e}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="mt-3 flex justify-end">
                        <Button variant="secondary" size="sm">
                          {t('saveAsRca')}
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
