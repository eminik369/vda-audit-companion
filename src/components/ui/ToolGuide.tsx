'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown, Info, ListChecks } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ToolGuideText = string | string[];

export interface ToolGuideBilingual {
  it: ToolGuideText;
  en: ToolGuideText;
}

export interface ToolGuideChecklistItem {
  it: string;
  en: string;
}

export interface ToolGuideProps {
  /** Section/page name surfaced as the panel title (left side IT, right side EN). */
  pageTitle?: ToolGuideBilingual;
  /** Optional short tagline shown ALWAYS, even when the panel is collapsed. */
  summary?: ToolGuideBilingual;
  /** What the screen does in the tool — 1-2 lines. */
  whatItDoes: ToolGuideBilingual;
  /** What inputs the user / system feed in. */
  inputs: ToolGuideBilingual;
  /** Each button / action one-by-one (lists supported). */
  buttons: ToolGuideBilingual;
  /** What the screen produces (DB rows, files, statuses). */
  outputs: ToolGuideBilingual;
  /** What needs to be wired to make this operational in production. */
  toMakeOperational: ToolGuideBilingual;
  /**
   * Optional manual checklist for things the tool cannot do alone
   * (e.g. PKI signing, ERP push, supplier email). Rendered as
   * checkboxes the user can tick to record manual completion locally.
   */
  manualChecklist?: ToolGuideChecklistItem[];
  /** Default closed (panel is opt-in). Pass `true` to start expanded. */
  defaultOpen?: boolean;
}

function renderText(value: ToolGuideText): ReactNode {
  if (Array.isArray(value)) {
    return (
      <ul className="ml-4 list-disc space-y-1 text-sm text-fg-muted">
        {value.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    );
  }
  return <p className="text-sm text-fg-muted">{value}</p>;
}

interface SectionProps {
  index: number;
  labelIt: string;
  labelEn: string;
  data: ToolGuideBilingual;
}

function GuideSection({ index, labelIt, labelEn, data }: SectionProps) {
  return (
    <div className="grid grid-cols-1 gap-3 border-t border-border-subtle py-4 first:border-t-0 lg:grid-cols-2 lg:gap-6">
      <div>
        <div className="mb-2 inline-flex items-center gap-2">
          <span className="rounded-sm border border-accent-muted bg-accent-faint/20 px-1.5 py-0.5 font-mono text-2xs font-bold uppercase tracking-wider text-accent">
            IT · Indicazione {index}
          </span>
          <span className="font-display text-sm font-semibold text-fg-primary">
            {labelIt}
          </span>
        </div>
        {renderText(data.it)}
      </div>
      <div>
        <div className="mb-2 inline-flex items-center gap-2">
          <span className="rounded-sm border border-accent-muted bg-accent-faint/20 px-1.5 py-0.5 font-mono text-2xs font-bold uppercase tracking-wider text-accent">
            EN · Note {index}
          </span>
          <span className="font-display text-sm font-semibold text-fg-primary">
            {labelEn}
          </span>
        </div>
        {renderText(data.en)}
      </div>
    </div>
  );
}

/**
 * ToolGuide
 * ---------
 * Bilingual (IT/EN) operator panel mounted on every page. Shows what the
 * screen does, its inputs, what each button performs, what it outputs,
 * and what would need to be wired up to make it production-ready.
 *
 * Pannello bilingue (IT/EN) montato su ogni pagina. Spiega cosa fa la
 * schermata, gli input, cosa fa ogni tasto, l'output, e cosa serve per
 * renderla operativa in produzione.
 */
export function ToolGuide({
  pageTitle,
  summary,
  whatItDoes,
  inputs,
  buttons,
  outputs,
  toMakeOperational,
  manualChecklist,
  defaultOpen = false,
}: ToolGuideProps) {
  const it = summary?.it ?? whatItDoes.it;
  const en = summary?.en ?? whatItDoes.en;
  const summaryIt = Array.isArray(it) ? it[0] : it;
  const summaryEn = Array.isArray(en) ? en[0] : en;
  const [open, setOpen] = useState(defaultOpen);
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  return (
    <section
      aria-label="Tool guide"
      className="rounded-lg border border-border-subtle bg-bg-elevated"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left hover:bg-bg-hover"
        aria-expanded={open}
      >
        <div className="flex flex-1 items-start gap-3">
          <Info className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="rounded-sm border border-accent-muted bg-accent-faint/20 px-1.5 py-0.5 font-mono text-2xs font-bold uppercase tracking-wider text-accent">
                Guida · Guide
              </span>
              <span className="font-display text-sm font-semibold text-fg-primary">
                {pageTitle ? `${pageTitle.it} · ${pageTitle.en}` : 'Guida pagina · Page guide'}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1 text-xs lg:grid-cols-2 lg:gap-4">
              <p className="text-fg-muted">
                <span className="font-mono text-2xs uppercase text-accent">IT · </span>
                {summaryIt}
              </p>
              <p className="text-fg-muted">
                <span className="font-mono text-2xs uppercase text-accent">EN · </span>
                {summaryEn}
              </p>
            </div>
            <div className="text-2xs text-fg-subtle">
              {open
                ? '↑ Clicca per chiudere · click to collapse'
                : '↓ Clicca per vedere indicazioni complete · click for full instructions (input, tasti, output, produzione)'}
            </div>
          </div>
        </div>
        <ChevronDown
          className={cn(
            'mt-1 h-4 w-4 flex-none text-fg-subtle transition-transform',
            open && 'rotate-180',
          )}
          aria-hidden
        />
      </button>

      {open && (
        <div className="border-t border-border-subtle bg-bg-surface px-4 pb-4 pt-1">
          <div className="border-b border-border-subtle pb-2 pt-3 text-center">
            <span className="label-caps-2xs text-fg-subtle">
              SPIEGAZIONI · INSTRUCTIONS · come si usa, cosa serve, cosa esce, cosa manca per produzione
            </span>
          </div>
          <GuideSection
            index={1}
            labelIt="Come si usa questa schermata"
            labelEn="How you use this screen"
            data={whatItDoes}
          />
          <GuideSection
            index={2}
            labelIt="Cosa serve dargli in input"
            labelEn="What you need to feed in"
            data={inputs}
          />
          <GuideSection
            index={3}
            labelIt="Cosa fanno i tasti e perché"
            labelEn="What each button does and why"
            data={buttons}
          />
          <GuideSection
            index={4}
            labelIt="Cosa ottieni come output"
            labelEn="What you get out of it"
            data={outputs}
          />
          <GuideSection
            index={5}
            labelIt="Cosa manca per renderlo operativo davvero"
            labelEn="What is needed to make it production-ready"
            data={toMakeOperational}
          />

          {manualChecklist && manualChecklist.length > 0 && (
            <div className="mt-3 border-t border-border-subtle pt-3">
              <div className="mb-2 flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-accent" aria-hidden />
                <span className="rounded-sm border border-accent-muted bg-accent-faint/20 px-1.5 py-0.5 font-mono text-2xs font-bold uppercase tracking-wider text-accent">
                  Checklist 6 · Step manuali
                </span>
                <span className="font-display text-sm font-semibold text-fg-primary">
                  Cose da fare a mano · Manual to-do
                </span>
              </div>
              <ul className="space-y-2">
                {manualChecklist.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <input
                      id={`tg-check-${i}`}
                      type="checkbox"
                      checked={!!checked[i]}
                      onChange={(e) =>
                        setChecked((prev) => ({ ...prev, [i]: e.target.checked }))
                      }
                      className="mt-1 h-4 w-4 cursor-pointer rounded-sm border border-border accent-accent"
                    />
                    <label
                      htmlFor={`tg-check-${i}`}
                      className={cn(
                        'cursor-pointer leading-snug',
                        checked[i] ? 'text-fg-subtle line-through' : 'text-fg-muted',
                      )}
                    >
                      <span className="text-fg-primary">IT:</span> {item.it}
                      <br />
                      <span className="text-fg-primary">EN:</span> {item.en}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
