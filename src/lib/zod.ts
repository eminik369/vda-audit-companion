/**
 * Zod validators for the AI Quality & Audit Companion domain.
 *
 * Every server action should parse its input through one of the schemas
 * below before touching Prisma. Enum shapes come from `src/lib/enums.ts`
 * (single source of truth — SQLite doesn't have native enums).
 */

import { z } from 'zod';

import {
  CapaStatus,
  ChecklistKind,
  ChecklistResponse,
  DefectClass,
  DocumentType,
  EdgeRelation,
  EightDStep,
  EvidenceKind,
  FindingStatus,
  GapStatus,
  LotStatus,
  NcStatus,
  NodeKind,
  PlanStatus,
  ProductStatus,
  ProductSupplierRole,
  ProgramStatus,
  RunResult,
  RunStatus,
  Severity,
  SiteKind,
  StepStatus,
  SuggestionKind,
  SuggestionSubjectType,
  TisaxStatus,
  UserRole,
  VdaCategory,
  Locale,
} from './enums';

// ---------- Primitives ----------

export const cuid = z.string().cuid({ message: 'Invalid CUID' });
export const shortString = z.string().min(1).max(200);
export const mediumString = z.string().min(1).max(2000);
export const longString = z.string().min(1).max(20000);
export const isoDate = z.coerce.date();
export const localeSchema = z.enum(Locale);

/**
 * Fields stored as JSON strings in SQLite. Accept either the raw object or
 * an already-stringified JSON payload — we re-serialize in server actions.
 */
const jsonString = z.string().refine(
  (v) => {
    try {
      JSON.parse(v);
      return true;
    } catch {
      return false;
    }
  },
  { message: 'Must be valid JSON' },
);

export const stringArrayJson = z
  .union([z.array(z.string()), jsonString])
  .transform((v) => (Array.isArray(v) ? JSON.stringify(v) : v));

export const anyJson = z
  .union([z.record(z.any()), z.array(z.any()), jsonString])
  .transform((v) =>
    typeof v === 'string' ? v : JSON.stringify(v),
  );

// ---------- Enum schemas ----------

export const userRoleEnum = z.enum(UserRole);
export const productStatusEnum = z.enum(ProductStatus);
export const tisaxStatusEnum = z.enum(TisaxStatus);
export const productSupplierRoleEnum = z.enum(ProductSupplierRole);
export const programStatusEnum = z.enum(ProgramStatus);
export const planStatusEnum = z.enum(PlanStatus);
export const runStatusEnum = z.enum(RunStatus);
export const runResultEnum = z.enum(RunResult);
export const checklistKindEnum = z.enum(ChecklistKind);
export const checklistResponseEnum = z.enum(ChecklistResponse);
export const vdaCategoryEnum = z.enum(VdaCategory);
export const severityEnum = z.enum(Severity);
export const defectClassEnum = z.enum(DefectClass);
export const findingStatusEnum = z.enum(FindingStatus);
export const ncStatusEnum = z.enum(NcStatus);
export const capaStatusEnum = z.enum(CapaStatus);
export const eightDStepEnum = z.enum(EightDStep);
export const stepStatusEnum = z.enum(StepStatus);
export const documentTypeEnum = z.enum(DocumentType);
export const evidenceKindEnum = z.enum(EvidenceKind);
export const lotStatusEnum = z.enum(LotStatus);
export const nodeKindEnum = z.enum(NodeKind);
export const edgeRelationEnum = z.enum(EdgeRelation);
export const suggestionKindEnum = z.enum(SuggestionKind);
export const suggestionSubjectTypeEnum = z.enum(SuggestionSubjectType);
export const gapStatusEnum = z.enum(GapStatus);
export const siteKindEnum = z.enum(SiteKind);

// ---------- User ----------

export const createUserInput = z.object({
  email: z.string().email(),
  name: shortString,
  role: userRoleEnum,
  locale: localeSchema.default('it'),
  department: shortString.optional(),
  plantCode: z.string().max(16).optional(),
  certifications: z.array(z.string()).optional(),
});
export type CreateUserInput = z.infer<typeof createUserInput>;

// ---------- Customer / CSR ----------

export const createCustomerInput = z.object({
  name: shortString,
  code: z.string().min(1).max(16),
  headquartersCity: shortString,
  country: z.string().length(2).default('DE'),
  contractOwner: shortString.optional(),
});

export const createCsrInput = z.object({
  customerId: cuid,
  csrId: shortString,
  title: shortString,
  description: mediumString,
  clauseRefs: z.array(z.string().min(1)).min(1),
  auditFrequencyMonths: z.number().int().min(1).max(60),
  controlPlanRequired: z.boolean().default(true),
  escalationClasses: z.array(z.string()).default([]),
  effectiveFrom: isoDate,
  effectiveUntil: isoDate.optional(),
  documentId: cuid.optional(),
});
export type CreateCsrInput = z.infer<typeof createCsrInput>;

// ---------- Product / Supplier ----------

export const createProductInput = z.object({
  partNumber: shortString,
  family: shortString,
  description: mediumString,
  customerId: cuid,
  productionLine: shortString,
  plantCode: z.string().max(16),
  status: productStatusEnum,
  safetyRelevant: z.boolean().default(false),
  regulated: z.boolean().default(false),
  controlPlanRef: shortString.optional(),
  controlPlanDocId: cuid.optional(),
});

export const createSupplierInput = z.object({
  name: shortString,
  code: z.string().min(1).max(32),
  tier: z.number().int().min(1).max(3),
  country: z.string().length(2).default('DE'),
  city: shortString,
  tisaxStatus: tisaxStatusEnum,
  tisaxLabel: shortString.optional(),
  tisaxExpiresAt: isoDate.optional(),
  iatfCertified: z.boolean().default(false),
  iso9001: z.boolean().default(true),
});

export const productSupplierLinkInput = z.object({
  productId: cuid,
  supplierId: cuid,
  sinceDate: isoDate,
  role: productSupplierRoleEnum,
});

// ---------- Audit program / plan / run ----------

export const createAuditProgramInput = z.object({
  name: z.string().min(3).max(200),
  year: z.number().int().min(2024).max(2032),
  customerId: cuid.optional(),
  csrId: cuid.optional(),
  clauseRefs: z.array(z.string()).min(1),
  riskBasis: z.record(z.any()).default({}),
});
export type CreateAuditProgramInput = z.infer<typeof createAuditProgramInput>;

export const updateAuditProgramStatusInput = z.object({
  id: cuid,
  status: programStatusEnum,
});

export const createAuditPlanInput = z.object({
  programId: cuid,
  productId: cuid,
  scheduledFor: isoDate,
  frequencyMonths: z.number().int().min(1).max(60).default(12),
  scope: z.record(z.any()).default({}),
  samplePlan: z.record(z.any()).default({}),
});
export type CreateAuditPlanInput = z.infer<typeof createAuditPlanInput>;

export const scheduleAuditRunInput = z.object({
  planId: cuid,
  productId: cuid,
  leadAuditorId: cuid,
  assigneeIds: z.array(cuid).default([]),
  clauseRefs: z.array(z.string()).min(1),
  riskScore: z.number().int().min(0).max(100).optional(),
});

export const startAuditRunInput = z.object({ runId: cuid });

export const completeAuditRunInput = z.object({
  runId: cuid,
  summary: z.string().min(10).max(20000),
  overallResult: runResultEnum,
});
export type CompleteAuditRunInput = z.infer<typeof completeAuditRunInput>;

// ---------- Checklist ----------

export const upsertChecklistTemplateInput = z.object({
  id: cuid.optional(),
  name: shortString,
  description: mediumString.optional(),
  locale: localeSchema.default('it'),
  version: z.string().default('1.0'),
});

export const createChecklistItemInput = z.object({
  kind: checklistKindEnum,
  templateId: cuid.optional(),
  clonedFromId: cuid.optional(),
  planId: cuid.optional(),
  runId: cuid.optional(),
  sequence: z.number().int().min(0),
  category: vdaCategoryEnum,
  clauseRef: z.string().min(1).max(64),
  question: mediumString,
  questionKey: z.string().max(120).optional(),
  severity: severityEnum,
  expectedAnswer: mediumString.optional(),
});

export const respondChecklistItemInput = z.object({
  itemId: cuid,
  response: checklistResponseEnum,
  note: mediumString.optional(),
  evidenceIds: z.array(cuid).default([]),
});
export type RespondChecklistItemInput = z.infer<
  typeof respondChecklistItemInput
>;

export const reorderChecklistItemsInput = z.object({
  runId: cuid,
  orderedIds: z.array(cuid).min(1),
});

// ---------- Finding / NC / CAPA ----------

export const createFindingInput = z.object({
  runId: cuid,
  checklistItemId: cuid.optional(),
  title: z.string().min(3).max(200),
  description: mediumString,
  classification: defectClassEnum,
  severity: severityEnum,
  clauseRef: z.string().min(1).max(64),
  evidenceIds: z.array(cuid).default([]),
  aiSuggested: z.boolean().default(false),
  aiConfidence: z.number().min(0).max(1).optional(),
});
export type CreateFindingInput = z.infer<typeof createFindingInput>;

export const classifyFindingInput = z.object({
  findingId: cuid,
  classification: defectClassEnum,
  aiSuggestionId: cuid.optional(),
  aiConfidence: z.number().min(0).max(1).optional(),
});

export const closeFindingInput = z.object({
  findingId: cuid,
  resolutionNote: mediumString,
});

export const updateFindingStatusInput = z.object({
  findingId: cuid,
  status: findingStatusEnum,
});

export const promoteFindingToNcInput = z.object({
  findingId: cuid,
  ownerId: cuid,
  containment: mediumString.optional(),
  linkedLotIds: z.array(cuid).default([]),
  targetCloseAt: isoDate.optional(),
});
export type PromoteFindingToNcInput = z.infer<typeof promoteFindingToNcInput>;

export const escalateNcInput = z.object({
  ncId: cuid,
  note: mediumString,
});

export const updateNcStatusInput = z.object({
  ncId: cuid,
  status: ncStatusEnum,
});

export const updateCapaStepInput = z.object({
  stepId: cuid,
  status: stepStatusEnum,
  title: shortString.optional(),
  description: mediumString.optional(),
  ownerId: cuid.optional(),
  dueAt: isoDate.optional(),
  doneAt: isoDate.optional(),
  evidenceIds: z.array(cuid).optional(),
});
export type UpdateCapaStepInput = z.infer<typeof updateCapaStepInput>;

export const completeCapaInput = z.object({
  capaId: cuid,
  effectivenessScore: z.number().min(0).max(1).optional(),
  effectivenessVerifiedAt: isoDate.optional(),
});

export const createCapaStepInput = z.object({
  capaId: cuid,
  step: eightDStepEnum,
  title: shortString,
  description: mediumString,
  ownerId: cuid.optional(),
  dueAt: isoDate.optional(),
});

// ---------- Documents / Evidence / RAG ----------

export const ingestDocumentInput = z.object({
  type: documentTypeEnum,
  title: shortString,
  reference: shortString,
  version: z.string().min(1).max(32),
  effectiveFrom: isoDate,
  effectiveUntil: isoDate.optional(),
  locale: localeSchema.default('it'),
  mimeType: z.string().max(120).default('application/pdf'),
  supplierId: cuid.optional(),
  filePath: z.string().max(512).optional(),
  content: longString, // raw text — chunks are generated from this
});
export type IngestDocumentInput = z.infer<typeof ingestDocumentInput>;

export const linkControlPlanInput = z.object({
  productId: cuid,
  documentId: cuid,
});

export const createEvidenceInput = z.object({
  kind: evidenceKindEnum,
  label: shortString,
  path: z.string().min(1).max(512),
  sha256: z.string().length(64),
  metadata: z.record(z.any()).default({}),
  capturedById: cuid.optional(),
});

export const docRagQueryInput = z.object({
  query: z.string().min(3).max(2000),
  scope: z
    .object({
      documentIds: z.array(cuid).optional(),
      types: z.array(documentTypeEnum).optional(),
    })
    .optional(),
  topK: z.number().int().min(1).max(20).default(5),
});

// ---------- Lots / SPC / Vision ----------

export const createLotInput = z.object({
  lotNumber: shortString,
  productId: cuid,
  supplierId: cuid.optional(),
  quantity: z.number().int().min(1),
  producedAt: isoDate,
  status: lotStatusEnum.default('IN_PROCESS'),
  traceabilityDepth: z.number().int().min(0).max(5).default(1),
});

export const createTestResultInput = z.object({
  lotId: cuid,
  characteristic: shortString,
  unit: z.string().min(1).max(16),
  value: z.number(),
  usl: z.number(),
  lsl: z.number(),
  target: z.number().optional(),
  sigma: z.number().positive().optional(),
  measuredAt: isoDate,
  instrumentId: z.string().max(64).optional(),
  operatorId: z.string().max(64).optional(),
});

export const reviewVisionInput = z.object({
  inspectionId: cuid,
  humanAgrees: z.boolean(),
  overrideClass: defectClassEnum.optional(),
  note: mediumString.optional(),
});

// ---------- AI Suggestions ----------

export const createAiSuggestionInput = z.object({
  kind: suggestionKindEnum,
  subjectType: suggestionSubjectTypeEnum,
  subjectId: cuid,
  payload: anyJson,
  citations: z
    .union([z.array(z.record(z.any())), jsonString])
    .transform((v) => (Array.isArray(v) ? JSON.stringify(v) : v))
    .default('[]'),
  confidence: z.number().min(0).max(1),
  rationale: mediumString.optional(),
});
export type CreateAiSuggestionInput = z.infer<typeof createAiSuggestionInput>;

export const reviewAiSuggestionInput = z.object({
  id: cuid,
  accepted: z.boolean(),
  note: mediumString.optional(),
});

// ---------- CSR Gap ----------

export const createCsrGapInput = z.object({
  programId: cuid,
  csrId: cuid,
  requirement: mediumString,
  status: gapStatusEnum.default('OPEN'),
  severity: severityEnum,
  notes: mediumString.optional(),
  evidenceRefIds: z.array(cuid).default([]),
});

export const updateCsrGapStatusInput = z.object({
  id: cuid,
  status: gapStatusEnum,
  notes: mediumString.optional(),
});

// ---------- Packages ----------

export const generateEvidencePackInput = z.object({ runId: cuid });
export const signAuditPackageInput = z.object({
  packageId: cuid,
  signedById: cuid,
});

// ---------- Traceability ----------

export const traceabilityQueryInput = z.object({
  nodeKind: nodeKindEnum,
  refId: z.string().min(1),
  depth: z.number().int().min(1).max(5).default(2),
});

// ---------- Activity log ----------

export const createActivityLogInput = z.object({
  actorId: cuid.optional(),
  action: z.string().min(1).max(120),
  entityType: z.string().min(1).max(64),
  entityId: z.string().min(1).max(64),
  diff: z
    .union([z.record(z.any()), jsonString])
    .transform((v) =>
      typeof v === 'string' ? v : JSON.stringify(v),
    )
    .optional(),
  ip: z.string().max(64).optional(),
  userAgent: z.string().max(512).optional(),
});

// ---------- Admin / Geo ----------

export const createPlantInput = z.object({
  code: z.string().min(1).max(16),
  name: shortString,
  city: shortString,
  country: z.string().length(2).default('IT'),
});

export const createSiteInput = z.object({
  plantId: cuid,
  code: z.string().min(1).max(32),
  name: shortString,
  kind: siteKindEnum,
});

// ---------- Response envelope ----------

/**
 * Standard server-action result shape. Use `ok(data)` / `fail(code, message)`
 * helpers from business code; this schema exists for runtime validation
 * when results cross trust boundaries (e.g., RSC → client component).
 */
export const serverActionResult = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), data: z.any() }),
  z.object({
    ok: z.literal(false),
    error: z.object({
      code: z.string(),
      message: z.string(),
      fieldErrors: z.record(z.array(z.string())).optional(),
    }),
  }),
]);
export type ServerActionResult<T = unknown> =
  | { ok: true; data: T }
  | {
      ok: false;
      error: {
        code: string;
        message: string;
        fieldErrors?: Record<string, string[]>;
      };
    };
