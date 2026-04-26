import 'server-only';

import { prisma } from '@/lib/db';
import type { DefectClass } from '@/lib/enums';

import { mulberry32, hashToInt, simulateDelay } from './shared';

export interface DefectDetection {
  bbox: [number, number, number, number];
  label: string;
  defectClass: DefectClass;
  confidence: number;
}

export interface DetectDefectsResult {
  defects: DefectDetection[];
  overallResult: 'PASS' | 'FAIL' | 'REVIEW';
}

interface DetectDefectsInput {
  lotId?: string;
  inspectionId: string;
}

const DEFECT_LABELS = [
  'scratch',
  'dent',
  'missing_label',
  'misaligned_seal',
  'coating_void',
  'crack',
  'burr',
  'color_deviation',
] as const;

export async function detectDefects(
  input: DetectDefectsInput,
): Promise<DetectDefectsResult> {
  await simulateDelay(`vision:${input.inspectionId}`, 350, 800);

  const inspection = await prisma.visionInspection.findUnique({
    where: { id: input.inspectionId },
    include: { defects: true },
  });

  if (!inspection) {
    return { defects: [], overallResult: 'PASS' };
  }

  // Prefer seeded detections if present.
  if (inspection.defects.length > 0) {
    const defects: DefectDetection[] = inspection.defects.map((d) => ({
      bbox: [d.bboxX, d.bboxY, d.bboxW, d.bboxH],
      label: d.label,
      defectClass: (d.defectClass as DefectClass) ?? 'C',
      confidence: Number(d.confidence.toFixed(3)),
    }));
    return {
      defects,
      overallResult: inferResult(inspection.overallDefectClass, defects),
    };
  }

  // Otherwise, synthesize deterministic detections from the image hash.
  const rng = mulberry32(hashToInt(inspection.imageSha256));
  const n = rng() < 0.9 ? 0 : rng() < 0.5 ? 1 : 2;
  const defects: DefectDetection[] = [];
  for (let i = 0; i < n; i++) {
    const label = DEFECT_LABELS[Math.floor(rng() * DEFECT_LABELS.length)];
    const cls: DefectClass =
      rng() < 0.15 ? 'A' : rng() < 0.5 ? 'B' : 'C';
    defects.push({
      bbox: [
        Math.round(50 + rng() * 400),
        Math.round(50 + rng() * 400),
        Math.round(30 + rng() * 120),
        Math.round(30 + rng() * 120),
      ],
      label,
      defectClass: cls,
      confidence: Number((0.6 + rng() * 0.35).toFixed(3)),
    });
  }

  return {
    defects,
    overallResult: inferResult(inspection.overallDefectClass, defects),
  };
}

function inferResult(
  overall: string | null,
  defects: DefectDetection[],
): DetectDefectsResult['overallResult'] {
  if (overall === 'A' || defects.some((d) => d.defectClass === 'A'))
    return 'FAIL';
  if (defects.length === 0 && overall === null) return 'PASS';
  if (defects.some((d) => d.confidence < 0.75)) return 'REVIEW';
  return defects.length > 0 ? 'REVIEW' : 'PASS';
}
