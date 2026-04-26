import 'server-only';

import { prisma } from '@/lib/db';
import type { Locale } from '@/lib/enums';

import { bowScore, simulateDelay, tokenize } from './shared';

export interface DocRagCitation {
  documentId: string;
  chunkId: string;
  snippet: string;
  clauseRef?: string;
  score: number;
}

export interface DocRagResult {
  answer: string;
  citations: DocRagCitation[];
  noAnswer: boolean;
}

interface DocRagInput {
  query: string;
  locale: Locale;
  scope?: {
    documentIds?: string[];
    types?: string[];
  };
  topK?: number;
}

const NO_ANSWER: Record<Locale, string> = {
  it: 'Non ho informazioni sufficienti nei documenti di riferimento per rispondere.',
  en: "I don't have enough sources in the reference library to answer.",
};

const ANSWER_PREFIX: Record<Locale, string> = {
  it: 'In base ai documenti indicizzati:',
  en: 'Based on the indexed documentation:',
};

// Prefix-based clause detector — bumps a chunk's score when it looks
// like the query is about a specific VDA / IATF / ISO / CSR clause.
const CLAUSE_PATTERNS = [
  /vda\s*6\.5/i,
  /vda\s*6\s*\.\s*5/i,
  /iatf\s*\d[\d.]*/i,
  /iso\s*\d+/i,
  /§\s*\d/i,
  /cp-[a-z0-9-]+/i,
];

export async function docRag(input: DocRagInput): Promise<DocRagResult> {
  const { query, locale } = input;
  const topK = input.topK ?? 5;
  const queryTokens = tokenize(query);

  // Pull candidate chunks. We over-fetch a bit so keyword scoring has
  // enough signal; we score in-memory afterwards.
  const chunks = await prisma.documentChunk.findMany({
    where: {
      document: {
        ...(input.scope?.documentIds
          ? { id: { in: input.scope.documentIds } }
          : {}),
        ...(input.scope?.types ? { type: { in: input.scope.types } } : {}),
      },
    },
    take: 300,
    include: {
      document: {
        select: {
          id: true,
          title: true,
          reference: true,
          type: true,
        },
      },
    },
  });

  await simulateDelay(`docRag:${query}`, 250, 600);

  const hasClauseIntent = CLAUSE_PATTERNS.some((re) => re.test(query));

  const scored = chunks
    .map((chunk) => {
      const base = bowScore(queryTokens, chunk.text);
      const heading = chunk.headingPath ?? '';
      const titleBonus = queryTokens.some((t) =>
        chunk.document.title.toLowerCase().includes(t),
      )
        ? 0.15
        : 0;
      const clauseBonus =
        hasClauseIntent && CLAUSE_PATTERNS.some((re) => re.test(heading))
          ? 0.25
          : 0;
      const score = Math.min(1, base + titleBonus + clauseBonus);
      return { chunk, score };
    })
    .filter(({ score }) => score >= 0.25)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  if (scored.length === 0) {
    return {
      answer: NO_ANSWER[locale],
      citations: [],
      noAnswer: true,
    };
  }

  const citations: DocRagCitation[] = scored.map(({ chunk, score }) => ({
    documentId: chunk.documentId,
    chunkId: chunk.id,
    snippet: makeSnippet(chunk.text, queryTokens),
    clauseRef: extractClauseRef(chunk.headingPath, chunk.text),
    score: Number(score.toFixed(3)),
  }));

  const answer = composeAnswer(locale, scored, citations);

  return {
    answer,
    citations,
    noAnswer: false,
  };
}

function makeSnippet(text: string, queryTokens: string[]): string {
  if (text.length <= 280) return text.trim();
  const lower = text.toLowerCase();
  let bestIdx = -1;
  for (const tok of queryTokens) {
    const idx = lower.indexOf(tok);
    if (idx !== -1 && (bestIdx === -1 || idx < bestIdx)) {
      bestIdx = idx;
    }
  }
  if (bestIdx === -1) {
    return `${text.slice(0, 240).trim()}…`;
  }
  const start = Math.max(0, bestIdx - 80);
  const end = Math.min(text.length, bestIdx + 200);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < text.length ? '…' : '';
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

function extractClauseRef(
  heading: string | null,
  text: string,
): string | undefined {
  const haystack = `${heading ?? ''} ${text.slice(0, 200)}`;
  for (const re of CLAUSE_PATTERNS) {
    const match = haystack.match(re);
    if (match) return match[0].trim();
  }
  return undefined;
}

function composeAnswer(
  locale: Locale,
  scored: ReadonlyArray<{
    chunk: {
      text: string;
      document: { title: string; reference: string };
    };
    score: number;
  }>,
  citations: DocRagCitation[],
): string {
  const lines: string[] = [ANSWER_PREFIX[locale]];
  scored.slice(0, 3).forEach(({ chunk }, i) => {
    const ref = citations[i];
    const title = chunk.document.title;
    const doc = chunk.document.reference;
    const snippet = ref?.snippet ?? chunk.text.slice(0, 240);
    lines.push(
      locale === 'it'
        ? `• [${i + 1}] ${title} (${doc}): «${snippet}»`
        : `• [${i + 1}] ${title} (${doc}): "${snippet}"`,
    );
  });
  return lines.join('\n');
}
