import 'server-only';

import { prisma } from '@/lib/db';

import { safeJsonArray } from './_shared';

export interface CsrFilter {
  customerId?: string;
  active?: boolean;
}

export interface CsrRow {
  id: string;
  csrId: string;
  title: string;
  customerName: string;
  customerCode: string;
  auditFrequencyMonths: number;
  controlPlanRequired: boolean;
  effectiveFrom: string;
  effectiveUntil: string | null;
  programsCount: number;
  openGaps: number;
}

export async function listCsrs(filter: CsrFilter = {}): Promise<CsrRow[]> {
  try {
    const now = new Date();
    const rows = await prisma.customerRequirement.findMany({
      where: {
        customerId: filter.customerId,
        ...(filter.active === true
          ? {
              effectiveFrom: { lte: now },
              OR: [
                { effectiveUntil: null },
                { effectiveUntil: { gte: now } },
              ],
            }
          : {}),
      },
      orderBy: [{ customer: { code: 'asc' } }, { csrId: 'asc' }],
      include: {
        customer: { select: { name: true, code: true } },
        _count: { select: { programs: true, gapFindings: true } },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      csrId: r.csrId,
      title: r.title,
      customerName: r.customer.name,
      customerCode: r.customer.code,
      auditFrequencyMonths: r.auditFrequencyMonths,
      controlPlanRequired: r.controlPlanRequired,
      effectiveFrom: r.effectiveFrom.toISOString(),
      effectiveUntil: r.effectiveUntil?.toISOString() ?? null,
      programsCount: r._count.programs,
      openGaps: r._count.gapFindings,
    }));
  } catch {
    return [];
  }
}

export async function getCsrWithGaps(id: string) {
  try {
    const csr = await prisma.customerRequirement.findUnique({
      where: { id },
      include: {
        customer: true,
        document: true,
        programs: {
          orderBy: [{ year: 'desc' }],
          select: {
            id: true,
            name: true,
            year: true,
            status: true,
          },
        },
        gapFindings: {
          orderBy: { detectedAt: 'desc' },
        },
      },
    });
    if (!csr) return null;
    return {
      id: csr.id,
      csrId: csr.csrId,
      title: csr.title,
      description: csr.description,
      clauseRefs: safeJsonArray(csr.clauseRefs),
      auditFrequencyMonths: csr.auditFrequencyMonths,
      controlPlanRequired: csr.controlPlanRequired,
      escalationClasses: safeJsonArray(csr.escalationClasses),
      effectiveFrom: csr.effectiveFrom.toISOString(),
      effectiveUntil: csr.effectiveUntil?.toISOString() ?? null,
      customer: csr.customer,
      document: csr.document,
      programs: csr.programs,
      gaps: csr.gapFindings.map((g) => ({
        id: g.id,
        requirement: g.requirement,
        status: g.status,
        severity: g.severity,
        notes: g.notes,
        detectedAt: g.detectedAt.toISOString(),
        resolvedAt: g.resolvedAt?.toISOString() ?? null,
      })),
    };
  } catch {
    return null;
  }
}

export interface GapAnalysisSummary {
  totalGaps: number;
  openGaps: number;
  resolvedGaps: number;
  riskAcceptedGaps: number;
  byCustomer: Array<{
    customerCode: string;
    customerName: string;
    open: number;
    resolved: number;
  }>;
  bySeverity: Array<{ severity: string; count: number }>;
}

export async function getGapAnalysis(): Promise<GapAnalysisSummary> {
  try {
    const [open, resolved, riskAccepted, bySeverityGroups, allGaps] =
      await Promise.all([
        prisma.csrGap.count({ where: { status: 'OPEN' } }),
        prisma.csrGap.count({ where: { status: 'RESOLVED' } }),
        prisma.csrGap.count({ where: { status: 'RISK_ACCEPTED' } }),
        prisma.csrGap.groupBy({
          by: ['severity'],
          _count: { severity: true },
        }),
        prisma.csrGap.findMany({
          include: {
            csr: { include: { customer: true } },
          },
        }),
      ]);

    const byCustomer = new Map<
      string,
      {
        customerCode: string;
        customerName: string;
        open: number;
        resolved: number;
      }
    >();
    for (const g of allGaps) {
      const key = g.csr.customer.code;
      const entry = byCustomer.get(key) ?? {
        customerCode: key,
        customerName: g.csr.customer.name,
        open: 0,
        resolved: 0,
      };
      if (g.status === 'OPEN') entry.open += 1;
      if (g.status === 'RESOLVED') entry.resolved += 1;
      byCustomer.set(key, entry);
    }

    return {
      totalGaps: open + resolved + riskAccepted,
      openGaps: open,
      resolvedGaps: resolved,
      riskAcceptedGaps: riskAccepted,
      byCustomer: Array.from(byCustomer.values()).sort(
        (a, b) => b.open - a.open,
      ),
      bySeverity: bySeverityGroups.map((g) => ({
        severity: g.severity,
        count: g._count.severity,
      })),
    };
  } catch {
    return {
      totalGaps: 0,
      openGaps: 0,
      resolvedGaps: 0,
      riskAcceptedGaps: 0,
      byCustomer: [],
      bySeverity: [],
    };
  }
}
