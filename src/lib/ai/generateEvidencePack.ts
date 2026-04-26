import 'server-only';

import { prisma } from '@/lib/db';
import type { Locale } from '@/lib/enums';
import { sha256Hex } from '@/lib/hash';

import { clamp, safeJsonParse, simulateDelay } from './shared';

export interface EvidencePackItem {
  type: 'document' | 'evidence' | 'testResult' | 'capaAction';
  id: string;
  title: string;
  clauseRef?: string;
}

export interface EvidencePackResult {
  items: EvidencePackItem[];
  hash: string;
  coverageScore: number;
  manifest: {
    auditRunId: string;
    generatedAt: string;
    documents: string[];
    evidence: string[];
    findings: string[];
    ncs: string[];
  };
}

interface EvidencePackInput {
  auditRunId: string;
  locale?: Locale;
}

const PACK_COPY = {
  it: {
    capaTitle: (ncNumber: string) => `CAPA per ${ncNumber}`,
  },
  en: {
    capaTitle: (ncNumber: string) => `CAPA for ${ncNumber}`,
  },
} as const;

export async function generateEvidencePack(
  input: EvidencePackInput,
): Promise<EvidencePackResult> {
  await simulateDelay(`pack:${input.auditRunId}`, 500, 1100);

  const locale: Locale = input.locale ?? 'it';
  const t = PACK_COPY[locale];

  const run = await prisma.auditRun.findUnique({
    where: { id: input.auditRunId },
    include: {
      product: { include: { controlPlanDoc: true } },
      items: true,
      findings: {
        include: {
          nonconformity: {
            include: {
              capa: { include: { steps: true } },
            },
          },
        },
      },
    },
  });

  if (!run) {
    return {
      items: [],
      hash: sha256Hex({ auditRunId: input.auditRunId, missing: true }),
      coverageScore: 0,
      manifest: {
        auditRunId: input.auditRunId,
        generatedAt: new Date().toISOString(),
        documents: [],
        evidence: [],
        findings: [],
        ncs: [],
      },
    };
  }

  const items: EvidencePackItem[] = [];
  const manifestDocs: string[] = [];
  const manifestEvidence: string[] = [];
  const manifestFindings: string[] = [];
  const manifestNcs: string[] = [];

  if (run.product.controlPlanDoc) {
    items.push({
      type: 'document',
      id: run.product.controlPlanDoc.id,
      title: run.product.controlPlanDoc.title,
      clauseRef: run.product.controlPlanDoc.reference,
    });
    manifestDocs.push(run.product.controlPlanDoc.id);
  }

  // All evidence referenced in checklist items + findings.
  const evidenceIds = new Set<string>();
  for (const ci of run.items) {
    for (const id of safeJsonParse<string[]>(ci.evidenceIds, [])) {
      evidenceIds.add(id);
    }
  }
  for (const f of run.findings) {
    for (const id of safeJsonParse<string[]>(f.evidenceIds, [])) {
      evidenceIds.add(id);
    }
  }

  const evidenceRows =
    evidenceIds.size > 0
      ? await prisma.evidence.findMany({
          where: { id: { in: Array.from(evidenceIds) } },
        })
      : [];
  for (const ev of evidenceRows) {
    items.push({
      type: 'evidence',
      id: ev.id,
      title: ev.label,
    });
    manifestEvidence.push(ev.id);
  }

  // Test results linked to the product via its lots (last 12).
  const lots = await prisma.lot.findMany({
    where: { productId: run.productId },
    orderBy: { producedAt: 'desc' },
    take: 12,
    include: {
      results: {
        take: 5,
        orderBy: { measuredAt: 'desc' },
      },
    },
  });
  for (const lot of lots) {
    for (const r of lot.results) {
      items.push({
        type: 'testResult',
        id: r.id,
        title: `${lot.lotNumber} · ${r.characteristic} = ${r.value.toFixed(3)} ${r.unit}`,
      });
    }
  }

  for (const finding of run.findings) {
    manifestFindings.push(finding.id);
    if (finding.nonconformity) {
      manifestNcs.push(finding.nonconformity.id);
      if (finding.nonconformity.capa) {
        items.push({
          type: 'capaAction',
          id: finding.nonconformity.capa.id,
          title: t.capaTitle(finding.nonconformity.ncNumber),
        });
      }
    }
  }

  const manifest = {
    auditRunId: run.id,
    generatedAt: new Date().toISOString(),
    documents: manifestDocs,
    evidence: manifestEvidence,
    findings: manifestFindings,
    ncs: manifestNcs,
  };

  const hash = sha256Hex({
    manifest,
    items: items.map((i) => ({ type: i.type, id: i.id })),
  });

  // Simple coverage heuristic: did we cover a control plan, some
  // evidence, every finding, and at least a few test results?
  let score = 0;
  if (manifestDocs.length > 0) score += 0.3;
  if (manifestEvidence.length >= run.findings.length) score += 0.3;
  if (items.filter((i) => i.type === 'testResult').length >= 10)
    score += 0.2;
  if (run.findings.every((f) => !f.nonconformity || f.nonconformity.capa))
    score += 0.2;

  return {
    items,
    hash,
    coverageScore: clamp(score, 0, 1),
    manifest,
  };
}
