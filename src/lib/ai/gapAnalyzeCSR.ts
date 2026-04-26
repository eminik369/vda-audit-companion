import 'server-only';

import { prisma } from '@/lib/db';
import type { Locale } from '@/lib/enums';

import { clamp, simulateDelay, safeJsonParse } from './shared';

export type CsrGapType =
  | 'MISSING_CONTROL_PLAN_ENTRY'
  | 'MISSING_AUDIT_FREQUENCY'
  | 'OUTDATED_DOCUMENT'
  | 'MISSING_EVIDENCE'
  | 'STALE_CERTIFICATE';

export interface CsrGapItem {
  type: CsrGapType;
  subject: string;
  expected: string;
  actual: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  clauseRef?: string;
}

export interface GapAnalyzeCSRResult {
  gaps: CsrGapItem[];
  coverageScore: number;
}

interface GapAnalyzeCSRInput {
  csrId?: string;
  programId?: string;
  locale?: Locale;
}

const NOW = () => new Date();

const COPY = {
  it: {
    csrSubject: (csrId: string) => `CSR ${csrId}`,
    programSubject: (name: string) => `Programma ${name}`,
    cpExpected: 'Control Plan ancorato per ogni prodotto in serie',
    cpActual: (n: number) =>
      `${n} prodotti in serie senza link al Control Plan`,
    auditExpected: (months: number) => `Audit ogni ${months} mesi`,
    auditActual: (n: number) => `${n} audit run in ritardo`,
    outdatedExpected: 'CSR rivista negli ultimi 24 mesi',
    outdatedActual: (date: string) => `effectiveFrom ${date}`,
    evidenceExpected: 'Evidence Pack generato per ogni run riportata',
    evidenceActual: (n: number) =>
      `${n} run riportate senza pacchetto firmato`,
    tisaxExpected: 'Tutti i fornitori in TISAX ACTIVE',
    tisaxActual: (n: number) =>
      `${n} fornitori in scadenza o scaduti`,
    storedFallback: 'gap rilevato',
  },
  en: {
    csrSubject: (csrId: string) => `CSR ${csrId}`,
    programSubject: (name: string) => `Program ${name}`,
    cpExpected: 'Control Plan anchored for every serial product',
    cpActual: (n: number) =>
      `${n} serial products without Control Plan link`,
    auditExpected: (months: number) => `Audit every ${months} months`,
    auditActual: (n: number) => `${n} overdue audit runs`,
    outdatedExpected: 'CSR reviewed within last 24 months',
    outdatedActual: (date: string) => `effectiveFrom ${date}`,
    evidenceExpected: 'Evidence Pack generated for every reported run',
    evidenceActual: (n: number) =>
      `${n} reported runs without a signed package`,
    tisaxExpected: 'All suppliers TISAX ACTIVE',
    tisaxActual: (n: number) =>
      `${n} suppliers expiring or expired`,
    storedFallback: 'gap detected',
  },
} as const;

export async function gapAnalyzeCSR(
  input: GapAnalyzeCSRInput,
): Promise<GapAnalyzeCSRResult> {
  await simulateDelay(
    `csrGap:${input.csrId ?? input.programId ?? 'all'}`,
    400,
    900,
  );

  const locale: Locale = input.locale ?? 'it';
  const t = COPY[locale];
  const gaps: CsrGapItem[] = [];

  const programs = input.programId
    ? await prisma.auditProgram.findMany({
        where: { id: input.programId },
        include: { csr: true, plans: { include: { runs: true } } },
      })
    : input.csrId
    ? await prisma.auditProgram.findMany({
        where: { csrId: input.csrId },
        include: { csr: true, plans: { include: { runs: true } } },
      })
    : [];

  const csrs = input.csrId
    ? await prisma.customerRequirement.findMany({
        where: { id: input.csrId },
      })
    : input.programId
    ? await prisma.customerRequirement.findMany({
        where: { programs: { some: { id: input.programId } } },
      })
    : [];

  for (const csr of csrs) {
    const clauseRefs = safeJsonParse<string[]>(csr.clauseRefs, []);
    const primaryClause = clauseRefs[0];

    // 1) Control-plan anchoring check via linked products.
    if (csr.controlPlanRequired) {
      const productsWithoutCp = await prisma.product.count({
        where: {
          controlPlanDocId: null,
          customerId: csr.customerId,
          status: { in: ['SERIAL', 'PPAP'] },
        },
      });
      if (productsWithoutCp > 0) {
        gaps.push({
          type: 'MISSING_CONTROL_PLAN_ENTRY',
          subject: t.csrSubject(csr.csrId),
          expected: t.cpExpected,
          actual: t.cpActual(productsWithoutCp),
          severity: 'HIGH',
          clauseRef: primaryClause,
        });
      }
    }

    // 2) Audit frequency: last run younger than auditFrequencyMonths.
    const frequencyMs =
      csr.auditFrequencyMonths * 30 * 24 * 60 * 60 * 1000;
    const threshold = new Date(NOW().getTime() - frequencyMs);
    const lateRuns = await prisma.auditRun.count({
      where: {
        plan: {
          program: {
            csrId: csr.id,
          },
        },
        OR: [
          { completedAt: null },
          { completedAt: { lt: threshold } },
        ],
      },
    });
    if (lateRuns > 0) {
      gaps.push({
        type: 'MISSING_AUDIT_FREQUENCY',
        subject: t.csrSubject(csr.csrId),
        expected: t.auditExpected(csr.auditFrequencyMonths),
        actual: t.auditActual(lateRuns),
        severity: 'MEDIUM',
        clauseRef: primaryClause,
      });
    }

    // 3) Outdated document: CSR effective doc older than 24 months.
    if (csr.effectiveFrom.getTime() < NOW().getTime() - 24 * 30 * 24 * 60 * 60 * 1000) {
      gaps.push({
        type: 'OUTDATED_DOCUMENT',
        subject: t.csrSubject(csr.csrId),
        expected: t.outdatedExpected,
        actual: t.outdatedActual(
          csr.effectiveFrom.toISOString().slice(0, 10),
        ),
        severity: 'LOW',
        clauseRef: primaryClause,
      });
    }
  }

  for (const program of programs) {
    const runsWithoutPackage = program.plans
      .flatMap((p) => p.runs)
      .filter((r) => r.status === 'REPORTED' && r.overallResult).length;
    if (runsWithoutPackage > 0) {
      const unpackagedRuns = await prisma.auditRun.count({
        where: {
          plan: { programId: program.id },
          status: 'REPORTED',
          package: null,
        },
      });
      if (unpackagedRuns > 0) {
        gaps.push({
          type: 'MISSING_EVIDENCE',
          subject: t.programSubject(program.name),
          expected: t.evidenceExpected,
          actual: t.evidenceActual(unpackagedRuns),
          severity: 'MEDIUM',
        });
      }
    }

    // Stale supplier certificates surfaced per program customer.
    if (program.customerId) {
      const stale = await prisma.supplier.count({
        where: {
          products: {
            some: { product: { customerId: program.customerId } },
          },
          tisaxStatus: { in: ['EXPIRED', 'EXPIRING'] },
        },
      });
      if (stale > 0) {
        gaps.push({
          type: 'STALE_CERTIFICATE',
          subject: t.programSubject(program.name),
          expected: t.tisaxExpected,
          actual: t.tisaxActual(stale),
          severity: 'HIGH',
        });
      }
    }
  }

  // Fold in any pre-seeded CsrGap rows so this function can surface
  // findings detected by seed/catalog authoring too.
  const storedFilter: { programId?: string; csrId?: string }[] = [];
  if (input.programId) storedFilter.push({ programId: input.programId });
  if (input.csrId) storedFilter.push({ csrId: input.csrId });
  if (storedFilter.length > 0) {
    const stored = await prisma.csrGap.findMany({
      where: { OR: storedFilter, status: 'OPEN' },
      take: 20,
      include: { csr: true },
    });
    for (const g of stored) {
      gaps.push({
        type: 'MISSING_EVIDENCE',
        subject: g.csr.csrId,
        expected: g.requirement,
        actual: g.notes ?? t.storedFallback,
        severity:
          g.severity === 'CRITICAL'
            ? 'HIGH'
            : g.severity === 'MAJOR'
            ? 'MEDIUM'
            : 'LOW',
      });
    }
  }

  const coverageScore = clamp(1 - gaps.length / 12, 0, 1);
  return {
    gaps,
    coverageScore: Number(coverageScore.toFixed(3)),
  };
}
