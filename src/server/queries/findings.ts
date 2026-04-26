import 'server-only';

import { prisma } from '@/lib/db';

import { safeJsonArray } from './_shared';

export interface FindingFilter {
  status?: string;
  classification?: string;
  severity?: string;
  runId?: string;
  clauseRef?: string;
  from?: Date;
  to?: Date;
}

export interface FindingRow {
  id: string;
  runId: string;
  title: string;
  classification: string;
  severity: string;
  status: string;
  clauseRef: string;
  aiSuggested: boolean;
  aiConfidence: number | null;
  createdAt: string;
  author: string;
}

export async function listFindings(
  filter: FindingFilter = {},
): Promise<FindingRow[]> {
  try {
    const rows = await prisma.finding.findMany({
      where: {
        status: filter.status,
        classification: filter.classification,
        severity: filter.severity,
        runId: filter.runId,
        clauseRef: filter.clauseRef,
        createdAt:
          filter.from || filter.to
            ? { gte: filter.from, lte: filter.to }
            : undefined,
      },
      orderBy: [{ classification: 'asc' }, { createdAt: 'desc' }],
      take: 200,
      include: { author: { select: { name: true } } },
    });
    return rows.map((r) => ({
      id: r.id,
      runId: r.runId,
      title: r.title,
      classification: r.classification,
      severity: r.severity,
      status: r.status,
      clauseRef: r.clauseRef,
      aiSuggested: r.aiSuggested,
      aiConfidence: r.aiConfidence,
      createdAt: r.createdAt.toISOString(),
      author: r.author.name,
    }));
  } catch {
    return [];
  }
}

export async function getFinding(id: string) {
  try {
    const finding = await prisma.finding.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
        checklistItem: true,
        run: {
          include: {
            product: true,
            leadAuditor: { select: { name: true } },
          },
        },
        nonconformity: {
          include: {
            capa: { include: { steps: true } },
            owner: { select: { id: true, name: true } },
          },
        },
      },
    });
    if (!finding) return null;
    return {
      id: finding.id,
      runId: finding.runId,
      title: finding.title,
      description: finding.description,
      classification: finding.classification,
      severity: finding.severity,
      status: finding.status,
      clauseRef: finding.clauseRef,
      evidenceIds: safeJsonArray(finding.evidenceIds),
      aiSuggested: finding.aiSuggested,
      aiConfidence: finding.aiConfidence,
      createdAt: finding.createdAt.toISOString(),
      updatedAt: finding.updatedAt.toISOString(),
      author: finding.author,
      run: {
        id: finding.run.id,
        status: finding.run.status,
        productPart: finding.run.product.partNumber,
        leadAuditor: finding.run.leadAuditor.name,
      },
      checklistItem: finding.checklistItem
        ? {
            id: finding.checklistItem.id,
            category: finding.checklistItem.category,
            clauseRef: finding.checklistItem.clauseRef,
            question: finding.checklistItem.question,
          }
        : null,
      nonconformity: finding.nonconformity
        ? {
            id: finding.nonconformity.id,
            ncNumber: finding.nonconformity.ncNumber,
            status: finding.nonconformity.status,
            owner: finding.nonconformity.owner,
            capa: finding.nonconformity.capa
              ? {
                  id: finding.nonconformity.capa.id,
                  status: finding.nonconformity.capa.status,
                  steps: finding.nonconformity.capa.steps.map((s) => ({
                    id: s.id,
                    step: s.step,
                    title: s.title,
                    status: s.status,
                  })),
                }
              : null,
          }
        : null,
    };
  } catch {
    return null;
  }
}

export interface FindingEvidence {
  id: string;
  kind: string;
  label: string;
  sha256: string;
  worm: boolean;
  capturedAt: string;
}

export async function getFindingEvidence(
  id: string,
): Promise<FindingEvidence[]> {
  try {
    const finding = await prisma.finding.findUnique({
      where: { id },
      select: { evidenceIds: true },
    });
    if (!finding) return [];
    const ids = safeJsonArray<string>(finding.evidenceIds);
    if (ids.length === 0) return [];
    const rows = await prisma.evidence.findMany({
      where: { id: { in: ids } },
    });
    return rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      label: r.label,
      sha256: r.sha256,
      worm: r.worm,
      capturedAt: r.capturedAt.toISOString(),
    }));
  } catch {
    return [];
  }
}
