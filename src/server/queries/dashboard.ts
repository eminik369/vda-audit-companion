import 'server-only';

import { prisma } from '@/lib/db';

/**
 * Returns the count of OPEN / IN_PROGRESS findings — displayed as a badge
 * next to the Findings nav item. Falls back to 0 if the DB isn't reachable
 * (e.g. before Agent 4 seeds the database) so the shell still renders.
 */
export async function getOpenFindingsCount(): Promise<number> {
  try {
    return await prisma.finding.count({
      where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
    });
  } catch {
    return 0;
  }
}

/** Count of AI insights that are still pending human review. */
export async function getUnreadInsightsCount(): Promise<number> {
  try {
    return await prisma.aiSuggestion.count({
      where: { reviewedAt: null },
    });
  } catch {
    return 0;
  }
}

export interface RecentEntity {
  id: string;
  title: string;
  kind: 'audit' | 'finding' | 'document' | 'nc';
  href: string;
}

/**
 * Returns up to 8 most-recently updated entities, mixed across audits,
 * findings, NCs and documents. Used to seed the command palette's
 * "Recent" column.
 */
export async function getRecentEntities(
  locale: string,
  limit = 8,
): Promise<RecentEntity[]> {
  try {
    const [audits, findings, ncs, docs] = await Promise.all([
      prisma.auditRun.findMany({
        orderBy: { updatedAt: 'desc' },
        take: 3,
        include: {
          product: { select: { partNumber: true, family: true } },
          plan: { include: { program: { select: { name: true } } } },
        },
      }),
      prisma.finding.findMany({
        orderBy: { updatedAt: 'desc' },
        take: 3,
        select: { id: true, title: true, updatedAt: true },
      }),
      prisma.nonconformity.findMany({
        orderBy: { updatedAt: 'desc' },
        take: 2,
        select: { id: true, ncNumber: true, updatedAt: true },
      }),
      prisma.document.findMany({
        orderBy: { updatedAt: 'desc' },
        take: 2,
        select: { id: true, title: true, updatedAt: true },
      }),
    ]);

    type Mixed = {
      id: string;
      title: string;
      kind: RecentEntity['kind'];
      href: string;
      at: Date;
    };

    const mixed: Mixed[] = [
      ...audits.map(
        (a): Mixed => ({
          id: a.id,
          title:
            a.plan?.program?.name && a.product?.partNumber
              ? `${a.plan.program.name} · ${a.product.partNumber}`
              : (a.plan?.program?.name ??
                a.product?.family ??
                a.product?.partNumber ??
                'Audit run'),
          kind: 'audit',
          href: `/${locale}/audits/${a.id}`,
          at: a.updatedAt,
        }),
      ),
      ...findings.map(
        (f): Mixed => ({
          id: f.id,
          title: f.title,
          kind: 'finding',
          href: `/${locale}/findings/${f.id}`,
          at: f.updatedAt,
        }),
      ),
      ...ncs.map(
        (n): Mixed => ({
          id: n.id,
          title: n.ncNumber,
          kind: 'nc',
          href: `/${locale}/nc-capa/${n.id}`,
          at: n.updatedAt,
        }),
      ),
      ...docs.map(
        (d): Mixed => ({
          id: d.id,
          title: d.title,
          kind: 'document',
          href: `/${locale}/documents/${d.id}`,
          at: d.updatedAt,
        }),
      ),
    ];

    mixed.sort((a, b) => b.at.getTime() - a.at.getTime());
    return mixed.slice(0, limit).map(({ at: _at, ...rest }) => rest);
  } catch {
    return [];
  }
}

// ---------- Dashboard KPIs ----------

export interface DashboardKpis {
  openFindings: number;
  openNcs: number;
  overdueAudits: number;
  tisaxAtRisk: number;
  coverageScore: number;
  aiSuggestionsPending: number;
}

export async function getKpis(): Promise<DashboardKpis> {
  try {
    const [
      openFindings,
      openNcs,
      overdueAudits,
      tisaxAtRisk,
      aiSuggestionsPending,
      totalPlans,
      donePlans,
    ] = await Promise.all([
      prisma.finding.count({
        where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
      }),
      prisma.nonconformity.count({
        where: { status: { notIn: ['CLOSED'] } },
      }),
      prisma.auditPlan.count({
        where: {
          status: 'PLANNED',
          scheduledFor: { lt: new Date() },
        },
      }),
      prisma.supplier.count({
        where: { tisaxStatus: { in: ['EXPIRING', 'EXPIRED'] } },
      }),
      prisma.aiSuggestion.count({ where: { accepted: null } }),
      prisma.auditPlan.count(),
      prisma.auditPlan.count({ where: { status: 'DONE' } }),
    ]);
    const coverageScore =
      totalPlans > 0 ? Number((donePlans / totalPlans).toFixed(3)) : 0;
    return {
      openFindings,
      openNcs,
      overdueAudits,
      tisaxAtRisk,
      coverageScore,
      aiSuggestionsPending,
    };
  } catch {
    return {
      openFindings: 0,
      openNcs: 0,
      overdueAudits: 0,
      tisaxAtRisk: 0,
      coverageScore: 0,
      aiSuggestionsPending: 0,
    };
  }
}

export interface RecentAuditRow {
  id: string;
  product: string;
  partNumber: string;
  leadAuditor: string;
  status: string;
  overallResult: string | null;
  startedAt: string | null;
  completedAt: string | null;
}

export async function getRecentAudits(
  limit: number = 8,
): Promise<RecentAuditRow[]> {
  try {
    const rows = await prisma.auditRun.findMany({
      take: limit,
      orderBy: [
        { completedAt: { sort: 'desc', nulls: 'last' } },
        { startedAt: { sort: 'desc', nulls: 'last' } },
      ],
      include: {
        product: { select: { family: true, partNumber: true } },
        leadAuditor: { select: { name: true } },
      },
    });
    return rows.map((row) => ({
      id: row.id,
      product: row.product.family,
      partNumber: row.product.partNumber,
      leadAuditor: row.leadAuditor.name,
      status: row.status,
      overallResult: row.overallResult,
      startedAt: row.startedAt?.toISOString() ?? null,
      completedAt: row.completedAt?.toISOString() ?? null,
    }));
  } catch {
    return [];
  }
}

export interface TopFindingRow {
  id: string;
  title: string;
  classification: string;
  severity: string;
  status: string;
  clauseRef: string;
  createdAt: string;
  runId: string;
}

export async function getTopFindings(
  limit: number = 5,
): Promise<TopFindingRow[]> {
  try {
    const rows = await prisma.finding.findMany({
      where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
      take: limit,
      orderBy: [{ classification: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      classification: r.classification,
      severity: r.severity,
      status: r.status,
      clauseRef: r.clauseRef,
      createdAt: r.createdAt.toISOString(),
      runId: r.runId,
    }));
  } catch {
    return [];
  }
}

export async function getCsrComplianceScore(): Promise<{
  score: number;
  totalCsrs: number;
  openGaps: number;
}> {
  try {
    const [totalCsrs, openGaps, resolvedGaps] = await Promise.all([
      prisma.customerRequirement.count(),
      prisma.csrGap.count({ where: { status: 'OPEN' } }),
      prisma.csrGap.count({ where: { status: 'RESOLVED' } }),
    ]);
    const denom = Math.max(1, openGaps + resolvedGaps);
    const score = Number((resolvedGaps / denom).toFixed(3));
    return { score, totalCsrs, openGaps };
  } catch {
    return { score: 0, totalCsrs: 0, openGaps: 0 };
  }
}

export interface AiInsightRow {
  id: string;
  kind: string;
  subjectType: string;
  subjectId: string;
  confidence: number;
  rationale: string | null;
  createdAt: string;
  accepted: boolean | null;
}

export async function getAiInsightsFeed(
  limit: number = 10,
): Promise<AiInsightRow[]> {
  try {
    const rows = await prisma.aiSuggestion.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      subjectType: r.subjectType,
      subjectId: r.subjectId,
      confidence: r.confidence,
      rationale: r.rationale,
      createdAt: r.createdAt.toISOString(),
      accepted: r.accepted,
    }));
  } catch {
    return [];
  }
}
