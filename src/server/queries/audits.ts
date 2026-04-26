import 'server-only';

import { prisma } from '@/lib/db';

import { safeJsonArray } from './_shared';

export interface AuditProgramRow {
  id: string;
  name: string;
  year: number;
  status: string;
  customer: { name: string } | null;
  clauseRefs: string[];
  plansCount: number;
  runsCount: number;
}

export async function listAuditPrograms(): Promise<AuditProgramRow[]> {
  try {
    const programs = await prisma.auditProgram.findMany({
      orderBy: [{ year: 'desc' }, { name: 'asc' }],
      include: {
        customer: { select: { name: true } },
        _count: { select: { plans: true } },
        plans: {
          select: {
            _count: { select: { runs: true } },
          },
        },
      },
    });
    return programs.map((p) => ({
      id: p.id,
      name: p.name,
      year: p.year,
      status: p.status,
      customer: p.customer ? { name: p.customer.name } : null,
      clauseRefs: safeJsonArray(p.clauseRefs),
      plansCount: p._count.plans,
      runsCount: p.plans.reduce((acc, x) => acc + x._count.runs, 0),
    }));
  } catch {
    return [];
  }
}

export interface AuditPlanFilter {
  programId?: string;
  productId?: string;
  status?: string;
  from?: Date;
  to?: Date;
}

export interface AuditPlanRow {
  id: string;
  programName: string;
  productPart: string;
  productFamily: string;
  scheduledFor: string;
  frequencyMonths: number;
  status: string;
  runsCount: number;
}

export async function listAuditPlans(
  filter: AuditPlanFilter = {},
): Promise<AuditPlanRow[]> {
  try {
    const plans = await prisma.auditPlan.findMany({
      where: {
        programId: filter.programId,
        productId: filter.productId,
        status: filter.status,
        scheduledFor:
          filter.from || filter.to
            ? { gte: filter.from, lte: filter.to }
            : undefined,
      },
      orderBy: { scheduledFor: 'asc' },
      include: {
        program: { select: { name: true } },
        product: { select: { partNumber: true, family: true } },
        _count: { select: { runs: true } },
      },
    });
    return plans.map((p) => ({
      id: p.id,
      programName: p.program.name,
      productPart: p.product.partNumber,
      productFamily: p.product.family,
      scheduledFor: p.scheduledFor.toISOString(),
      frequencyMonths: p.frequencyMonths,
      status: p.status,
      runsCount: p._count.runs,
    }));
  } catch {
    return [];
  }
}

export interface AuditRunFilter {
  status?: string;
  productId?: string;
  leadAuditorId?: string;
  planId?: string;
  from?: Date;
  to?: Date;
}

export interface AuditRunRow {
  id: string;
  productPart: string;
  productFamily: string;
  leadAuditorName: string;
  status: string;
  overallResult: string | null;
  startedAt: string | null;
  completedAt: string | null;
  findingsCount: number;
  riskScore: number | null;
}

export async function listAuditRuns(
  filter: AuditRunFilter = {},
): Promise<AuditRunRow[]> {
  try {
    const rows = await prisma.auditRun.findMany({
      where: {
        status: filter.status,
        productId: filter.productId,
        leadAuditorId: filter.leadAuditorId,
        planId: filter.planId,
        startedAt:
          filter.from || filter.to
            ? { gte: filter.from, lte: filter.to }
            : undefined,
      },
      orderBy: [{ startedAt: { sort: 'desc', nulls: 'last' } }],
      take: 100,
      include: {
        product: { select: { partNumber: true, family: true } },
        leadAuditor: { select: { name: true } },
        _count: { select: { findings: true } },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      productPart: r.product.partNumber,
      productFamily: r.product.family,
      leadAuditorName: r.leadAuditor.name,
      status: r.status,
      overallResult: r.overallResult,
      startedAt: r.startedAt?.toISOString() ?? null,
      completedAt: r.completedAt?.toISOString() ?? null,
      findingsCount: r._count.findings,
      riskScore: r.riskScore,
    }));
  } catch {
    return [];
  }
}

export async function getAuditRun(id: string) {
  try {
    const run = await prisma.auditRun.findUnique({
      where: { id },
      include: {
        product: { include: { customer: true, controlPlanDoc: true } },
        leadAuditor: true,
        assignees: true,
        plan: { include: { program: { include: { csr: true } } } },
        package: true,
        findings: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!run) return null;
    return {
      id: run.id,
      status: run.status,
      overallResult: run.overallResult,
      summary: run.summary,
      clauseRefs: safeJsonArray(run.clauseRefs),
      riskScore: run.riskScore,
      startedAt: run.startedAt?.toISOString() ?? null,
      completedAt: run.completedAt?.toISOString() ?? null,
      product: {
        id: run.product.id,
        partNumber: run.product.partNumber,
        family: run.product.family,
        customer: run.product.customer.name,
        controlPlan: run.product.controlPlanDoc
          ? {
              id: run.product.controlPlanDoc.id,
              title: run.product.controlPlanDoc.title,
              reference: run.product.controlPlanDoc.reference,
              version: run.product.controlPlanDoc.version,
            }
          : null,
      },
      leadAuditor: { id: run.leadAuditor.id, name: run.leadAuditor.name },
      assignees: run.assignees.map((a) => ({ id: a.id, name: a.name })),
      plan: {
        id: run.plan.id,
        scheduledFor: run.plan.scheduledFor.toISOString(),
        program: {
          id: run.plan.program.id,
          name: run.plan.program.name,
          csrId: run.plan.program.csr?.csrId ?? null,
        },
      },
      package: run.package
        ? {
            id: run.package.id,
            version: run.package.version,
            worm: run.package.worm,
            signedAt: run.package.signedAt?.toISOString() ?? null,
            contentHash: run.package.contentHash,
          }
        : null,
      findings: run.findings.map((f) => ({
        id: f.id,
        title: f.title,
        classification: f.classification,
        severity: f.severity,
        status: f.status,
        clauseRef: f.clauseRef,
      })),
    };
  } catch {
    return null;
  }
}

export async function getAuditRunChecklist(runId: string) {
  try {
    const items = await prisma.checklistItem.findMany({
      where: { runId },
      orderBy: { sequence: 'asc' },
    });
    return items.map((i) => ({
      id: i.id,
      sequence: i.sequence,
      category: i.category,
      clauseRef: i.clauseRef,
      question: i.question,
      questionKey: i.questionKey,
      severity: i.severity,
      expectedAnswer: i.expectedAnswer,
      response: i.response,
      responseNote: i.responseNote,
      evidenceIds: safeJsonArray(i.evidenceIds),
      scoredAt: i.scoredAt?.toISOString() ?? null,
    }));
  } catch {
    return [];
  }
}
