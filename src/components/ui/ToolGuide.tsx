'use client';

import { useState, type ReactNode } from 'react';
import { useLocale } from 'next-intl';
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
  pageTitle?: ToolGuideBilingual;
  summary?: ToolGuideBilingual;
  whatItDoes: ToolGuideBilingual;
  inputs: ToolGuideBilingual;
  buttons: ToolGuideBilingual;
  outputs: ToolGuideBilingual;
  toMakeOperational: ToolGuideBilingual;
  manualChecklist?: ToolGuideChecklistItem[];
  defaultOpen?: boolean;
}

type Lang = 'it' | 'en';

const LABELS: Record<
  Lang,
  {
    badge: string;
    pageGuide: string;
    sectionHeader: string;
    section1: string;
    section2: string;
    section3: string;
    section4: string;
    section5: string;
    sectionTag: (i: number) => string;
    collapse: string;
    expand: string;
    checklistTag: string;
    checklistTitle: string;
    aria: string;
  }
> = {
  it: {
    badge: 'Guida',
    pageGuide: 'Guida pagina',
    sectionHeader:
      'SPIEGAZIONI · come si usa, cosa serve, cosa esce, cosa manca per produzione',
    section1: 'Come si usa questa schermata',
    section2: 'Cosa serve dargli in input',
    section3: 'Cosa fanno i tasti e perché',
    section4: 'Cosa ottieni come output',
    section5: 'Cosa manca per renderlo operativo davvero',
    sectionTag: (i) => `IT · Indicazione ${i}`,
    collapse: '↑ Clicca per chiudere',
    expand:
      '↓ Clicca per vedere indicazioni complete (input, tasti, output, produzione)',
    checklistTag: 'Checklist · Step manuali',
    checklistTitle: 'Cose da fare a mano',
    aria: 'Guida operativa',
  },
  en: {
    badge: 'Guide',
    pageGuide: 'Page guide',
    sectionHeader:
      'INSTRUCTIONS · how to use it, what it needs, what it produces, what is missing for production',
    section1: 'How you use this screen',
    section2: 'What you need to feed in',
    section3: 'What each button does and why',
    section4: 'What you get out of it',
    section5: 'What is needed to make it production-ready',
    sectionTag: (i) => `EN · Note ${i}`,
    collapse: '↑ Click to collapse',
    expand: '↓ Click for full instructions (input, buttons, output, production)',
    checklistTag: 'Checklist · Manual steps',
    checklistTitle: 'Manual to-do',
    aria: 'Tool guide',
  },
};

function pickLang(locale: string): Lang {
  return locale === 'en' ? 'en' : 'it';
}

function pick(value: ToolGuideBilingual, lang: Lang): ToolGuideText {
  return value[lang];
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
  label: string;
  text: ToolGuideText;
  tag: string;
}

function GuideSection({ index, label, text, tag }: SectionProps) {
  return (
    <div className="border-t border-border-subtle py-4 first:border-t-0">
      <div className="mb-2 inline-flex items-center gap-2">
        <span className="rounded-sm border border-accent-muted bg-accent-faint/20 px-1.5 py-0.5 font-mono text-2xs font-bold uppercase tracking-wider text-accent">
          {tag}
        </span>
        <span className="font-display text-sm font-semibold text-fg-primary">
          {index}. {label}
        </span>
      </div>
      {renderText(text)}
    </div>
  );
}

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
  const locale = useLocale();
  const lang = pickLang(locale);
  const L = LABELS[lang];

  const summarySource = summary ?? whatItDoes;
  const summaryValue = pick(summarySource, lang);
  const summaryText = Array.isArray(summaryValue)
    ? summaryValue[0]
    : summaryValue;

  const [open, setOpen] = useState(defaultOpen);
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const titleText = pageTitle ? pageTitle[lang] : L.pageGuide;

  return (
    <section
      aria-label={L.aria}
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
                {L.badge}
              </span>
              <span className="font-display text-sm font-semibold text-fg-primary">
                {titleText as string}
              </span>
            </div>
            <p className="text-xs text-fg-muted">{summaryText}</p>
            <div className="text-2xs text-fg-subtle">
              {open ? L.collapse : L.expand}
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
              {L.sectionHeader}
            </span>
          </div>
          <GuideSection
            index={1}
            label={L.section1}
            tag={L.sectionTag(1)}
            text={pick(whatItDoes, lang)}
          />
          <GuideSection
            index={2}
            label={L.section2}
            tag={L.sectionTag(2)}
            text={pick(inputs, lang)}
          />
          <GuideSection
            index={3}
            label={L.section3}
            tag={L.sectionTag(3)}
            text={pick(buttons, lang)}
          />
          <GuideSection
            index={4}
            label={L.section4}
            tag={L.sectionTag(4)}
            text={pick(outputs, lang)}
          />
          <GuideSection
            index={5}
            label={L.section5}
            tag={L.sectionTag(5)}
            text={pick(toMakeOperational, lang)}
          />

          {manualChecklist && manualChecklist.length > 0 && (
            <div className="mt-3 border-t border-border-subtle pt-3">
              <div className="mb-2 flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-accent" aria-hidden />
                <span className="rounded-sm border border-accent-muted bg-accent-faint/20 px-1.5 py-0.5 font-mono text-2xs font-bold uppercase tracking-wider text-accent">
                  {L.checklistTag}
                </span>
                <span className="font-display text-sm font-semibold text-fg-primary">
                  {L.checklistTitle}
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
                      {item[lang]}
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
