import 'server-only';

import { prisma } from '@/lib/db';

import { safeJsonArray } from './_shared';

export interface NcFilter {
  status?: string;
  classification?: string;
  ownerId?: string;
  escalated?: boolean;
}

export interface NcRow {
  id: string;
  ncNumber: string;
  classification: string;
  status: string;
  escalated: boolean;
  owner: string;
  findingTitle: string;
  openDays: number;
  linkedLotsCount: number;
}

export async function listNcs(filter: NcFilter = {}): Promise<NcRow[]> {
  try {
    const rows = await prisma.nonconformity.findMany({
      where: {
        status: filter.status,
        classification: filter.classification,
        ownerId: filter.ownerId,
        escalated: filter.escalated,
      },
      orderBy: [{ classification: 'asc' }, { createdAt: 'desc' }],
      take: 200,
      include: {
        owner: { select: { name: true } },
        finding: { select: { title: true } },
      },
    });
    const now = Date.now();
    return rows.map((r) => ({
      id: r.id,
      ncNumber: r.ncNumber,
      classification: r.classification,
      status: r.status,
      escalated: r.escalated,
      owner: r.owner.name,
      findingTitle: r.finding.title,
      openDays: Math.max(
        0,
        Math.round((now - r.createdAt.getTime()) / (24 * 60 * 60 * 1000)),
      ),
      linkedLotsCount: safeJsonArray<string>(r.linkedLotIds).length,
    }));
  } catch {
    return [];
  }
}

export async function getNcWith8D(id: string) {
  try {
    const nc = await prisma.nonconformity.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true } },
        finding: {
          include: {
            run: {
              include: { product: { select: { partNumber: true } } },
            },
          },
        },
        capa: {
          include: {
            steps: {
              orderBy: { step: 'asc' },
              include: { owner: { select: { id: true, name: true } } },
            },
          },
        },
      },
    });
    if (!nc) return null;
    return {
      id: nc.id,
      ncNumber: nc.ncNumber,
      classification: nc.classification,
      status: nc.status,
      escalated: nc.escalated,
      escalatedAt: nc.escalatedAt?.toISOString() ?? null,
      escalationNote: nc.escalationNote,
      containment: nc.containment,
      linkedLotIds: safeJsonArray<string>(nc.linkedLotIds),
      createdAt: nc.createdAt.toISOString(),
      updatedAt: nc.updatedAt.toISOString(),
      owner: nc.owner,
      finding: {
        id: nc.finding.id,
        title: nc.finding.title,
        classification: nc.finding.classification,
        clauseRef: nc.finding.clauseRef,
        runId: nc.finding.runId,
        productPart: nc.finding.run.product.partNumber,
      },
      capa: nc.capa
        ? {
            id: nc.capa.id,
            status: nc.capa.status,
            openedAt: nc.capa.openedAt.toISOString(),
            targetCloseAt: nc.capa.targetCloseAt?.toISOString() ?? null,
            actualCloseAt: nc.capa.actualCloseAt?.toISOString() ?? null,
            effectivenessScore: nc.capa.effectivenessScore,
            effectivenessVerifiedAt:
              nc.capa.effectivenessVerifiedAt?.toISOString() ?? null,
            steps: nc.capa.steps.map((s) => ({
              id: s.id,
              step: s.step,
              title: s.title,
              description: s.description,
              status: s.status,
              dueAt: s.dueAt?.toISOString() ?? null,
              doneAt: s.doneAt?.toISOString() ?? null,
              owner: s.owner,
              evidenceIds: safeJsonArray<string>(s.evidenceIds),
            })),
          }
        : null,
    };
  } catch {
    return null;
  }
}
