import 'server-only';

import { prisma } from '@/lib/db';

import { safeJsonArray, safeJsonObject } from './_shared';

export interface RcaHypothesisRow {
  id: string;
  subjectId: string;
  title: string;
  explanation: string;
  evidenceFor: string[];
  evidenceAgainst: string[];
  likelihoodScore: number;
  createdAt: string;
  accepted: boolean | null;
}

export async function listRcaHypotheses(
  findingId: string,
): Promise<RcaHypothesisRow[]> {
  try {
    const rows = await prisma.aiSuggestion.findMany({
      where: {
        kind: 'ROOT_CAUSE',
        subjectType: 'Finding',
        subjectId: findingId,
      },
      orderBy: { createdAt: 'desc' },
      take: 25,
    });
    return rows.map((r) => {
      const payload = safeJsonObject<{
        title?: string;
        explanation?: string;
        evidenceFor?: string[];
        evidenceAgainst?: string[];
        likelihoodScore?: number;
        hypotheses?: Array<{
          title: string;
          explanation: string;
          evidenceFor: string[];
          evidenceAgainst: string[];
          likelihoodScore: number;
        }>;
      }>(r.payload, {});
      // If this is a bundle (first batch call), pick the top hypothesis
      const primary = payload.hypotheses?.[0];
      return {
        id: r.id,
        subjectId: r.subjectId,
        title: payload.title ?? primary?.title ?? 'Hypothesis',
        explanation:
          payload.explanation ?? primary?.explanation ?? r.rationale ?? '',
        evidenceFor:
          payload.evidenceFor ?? primary?.evidenceFor ?? [],
        evidenceAgainst:
          payload.evidenceAgainst ?? primary?.evidenceAgainst ?? [],
        likelihoodScore:
          payload.likelihoodScore ??
          primary?.likelihoodScore ??
          r.confidence,
        createdAt: r.createdAt.toISOString(),
        accepted: r.accepted,
      };
    });
  } catch {
    return [];
  }
}

export interface SimilarCaseRow {
  id: string;
  title: string;
  classification: string;
  status: string;
  createdAt: string;
  similarity: number;
  outcome: string;
}

/**
 * Returns up to 3 Findings in the same VDA category + classification as
 * the subject Finding. Similarity is synthetic (order-based) — the full
 * AI path lives in `src/lib/ai/suggestRootCause.ts`.
 */
export async function getSimilarCases(
  findingId: string,
): Promise<SimilarCaseRow[]> {
  try {
    const finding = await prisma.finding.findUnique({
      where: { id: findingId },
      include: { checklistItem: { select: { category: true } } },
    });
    if (!finding) return [];
    const category = finding.checklistItem?.category;
    const rows = await prisma.finding.findMany({
      where: {
        NOT: { id: finding.id },
        classification: finding.classification,
        checklistItem: category ? { category } : undefined,
      },
      orderBy: { createdAt: 'desc' },
      take: 3,
      include: {
        nonconformity: { include: { capa: true } },
      },
    });
    return rows.map((r, idx) => ({
      id: r.id,
      title: r.title,
      classification: r.classification,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
      similarity: Number((0.85 - idx * 0.08).toFixed(3)),
      outcome: r.nonconformity?.capa?.status === 'CLOSED'
        ? 'CAPA closed'
        : r.nonconformity
        ? 'NC open'
        : r.status === 'CLOSED'
        ? 'Closed without NC'
        : 'Open',
    }));
  } catch {
    return [];
  }
}
