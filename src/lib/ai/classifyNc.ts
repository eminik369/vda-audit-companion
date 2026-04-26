import 'server-only';

import type { DefectClass, Locale } from '@/lib/enums';

import { simulateDelay } from './shared';

export interface ClassifyNcResult {
  suggestedSeverity: DefectClass;
  reasoning: string;
  confidence: number;
}

interface ClassifyNcInput {
  title: string;
  description: string;
  locale: Locale;
}

const CLASS_A_KEYWORDS = [
  'safety',
  'sicurezza',
  'airbag',
  'crash',
  'tensione',
  'voltage',
  'crack',
  'crepa',
  'rottura',
  'sicurezza passiva',
  'brake failure',
  'freni',
  'short circuit',
  'cortocircuito',
  'hazard',
];

const CLASS_B_KEYWORDS = [
  'functional',
  'funzionale',
  'function',
  'deformazione',
  'deformation',
  'misura',
  'measurement',
  'performance',
  'torque',
  'coppia',
  'alignment',
  'allineamento',
  'drift',
  'leak',
  'perdita',
];

const CLASS_C_KEYWORDS = [
  'cosmetic',
  'estetico',
  'estetica',
  'color',
  'colore',
  'scratch',
  'graffio',
  'marcatura',
  'marking',
  'finitura',
  'finish',
  'label',
  'etichetta',
];

export async function classifyNc(
  input: ClassifyNcInput,
): Promise<ClassifyNcResult> {
  await simulateDelay(
    `classifyNc:${input.title}`,
    250,
    550,
  );
  const haystack = `${input.title} ${input.description}`.toLowerCase();

  const matchA = countMatches(haystack, CLASS_A_KEYWORDS);
  const matchB = countMatches(haystack, CLASS_B_KEYWORDS);
  const matchC = countMatches(haystack, CLASS_C_KEYWORDS);

  let cls: DefectClass = 'C';
  let confidence = 0.6;
  const matchedTerms: string[] = [];

  if (matchA.count > 0) {
    cls = 'A';
    confidence = Math.min(0.95, 0.75 + matchA.count * 0.05);
    matchedTerms.push(...matchA.terms);
  } else if (matchB.count > 0) {
    cls = 'B';
    confidence = Math.min(0.9, 0.65 + matchB.count * 0.05);
    matchedTerms.push(...matchB.terms);
  } else if (matchC.count > 0) {
    cls = 'C';
    confidence = Math.min(0.85, 0.6 + matchC.count * 0.05);
    matchedTerms.push(...matchC.terms);
  } else {
    cls = 'B';
    confidence = 0.5;
  }

  const reasoning = composeReasoning(input.locale, cls, matchedTerms);
  return {
    suggestedSeverity: cls,
    reasoning,
    confidence: Number(confidence.toFixed(2)),
  };
}

function countMatches(
  haystack: string,
  words: string[],
): { count: number; terms: string[] } {
  let count = 0;
  const terms: string[] = [];
  for (const w of words) {
    if (haystack.includes(w)) {
      count += 1;
      terms.push(w);
    }
  }
  return { count, terms };
}

function composeReasoning(
  locale: Locale,
  cls: DefectClass,
  matchedTerms: string[],
): string {
  if (locale === 'en') {
    if (matchedTerms.length === 0) {
      return `No strong signal in the text; defaulting to class ${cls} for reviewer judgement.`;
    }
    const label = classLabelEn(cls);
    return `Matched ${label} keywords: ${matchedTerms
      .slice(0, 5)
      .join(', ')}. Final decision remains with the reviewer.`;
  }
  if (matchedTerms.length === 0) {
    return `Nessun segnale forte nel testo; classe ${cls} come default, decisione al revisore.`;
  }
  const label = classLabelIt(cls);
  return `Rilevate parole chiave ${label}: ${matchedTerms
    .slice(0, 5)
    .join(', ')}. La decisione finale resta all’auditor.`;
}

function classLabelIt(cls: DefectClass): string {
  if (cls === 'A') return 'di classe A (sicurezza)';
  if (cls === 'B') return 'di classe B (funzionali)';
  return 'di classe C (estetiche)';
}
function classLabelEn(cls: DefectClass): string {
  if (cls === 'A') return 'Class A (safety)';
  if (cls === 'B') return 'Class B (functional)';
  return 'Class C (cosmetic)';
}
