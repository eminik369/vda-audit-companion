/**
 * Single source of truth for every string-backed enum in the schema.
 *
 * SQLite does not support native Prisma enums, so each enum in
 * `prisma/schema.prisma` is a `String` column. We mirror those values here
 * as `as const` tuples + exported union types, then reuse them in:
 *
 *   - Zod validators (`src/lib/zod.ts`) via `z.enum(...)`
 *   - Prisma writes (all enum-typed fields)
 *   - UI label maps (Italian + English)
 *
 * Locales supported: "it" (primary) and "en" (secondary).
 */

// ---------- Enum tuples (runtime) ----------

export const UserRole = [
  'ADMIN',
  'AUDITOR',
  'QUALITY_MGR',
  'SUPPLIER_MGR',
  'VIEWER',
] as const;

export const Locale = ['it', 'en'] as const;

export const ProductStatus = [
  'SERIAL',
  'PPAP',
  'PRE_SERIAL',
  'EOL',
  'SUSPENDED',
] as const;

export const TisaxStatus = ['ACTIVE', 'EXPIRING', 'EXPIRED', 'NONE'] as const;

export const ProductSupplierRole = [
  'PRIMARY',
  'SECONDARY',
  'SUB_COMPONENT',
] as const;

export const ProgramStatus = [
  'DRAFT',
  'APPROVED',
  'EXECUTING',
  'CLOSED',
] as const;

export const PlanStatus = [
  'PLANNED',
  'IN_PROGRESS',
  'DONE',
  'CANCELLED',
] as const;

export const RunStatus = [
  'SCHEDULED',
  'IN_PROGRESS',
  'REPORTED',
  'SIGNED',
  'CANCELLED',
] as const;

export const RunResult = ['PASS', 'PASS_WITH_FINDINGS', 'FAIL'] as const;

export const ChecklistKind = ['TEMPLATE', 'INSTANCE'] as const;

export const ChecklistResponse = ['OK', 'NOK', 'N/A'] as const;

export const VdaCategory = [
  'DIMENSIONAL',
  'FUNCTIONAL',
  'MATERIAL',
  'PACKAGING',
  'LABELING',
  'DOCUMENTATION',
  'SAFETY',
  'TRACEABILITY',
] as const;

export const Severity = ['CRITICAL', 'MAJOR', 'MINOR'] as const;

export const DefectClass = ['A', 'B', 'C'] as const;

export const FindingStatus = [
  'OPEN',
  'IN_PROGRESS',
  'CLOSED',
  'REJECTED',
] as const;

export const NcStatus = [
  'OPEN',
  'CONTAINMENT',
  'RCA',
  'CAPA',
  'VERIFICATION',
  'CLOSED',
] as const;

export const CapaStatus = [
  'OPEN',
  'IN_PROGRESS',
  'VERIFIED',
  'CLOSED',
  'REOPENED',
] as const;

export const EightDStep = [
  'D1',
  'D2',
  'D3',
  'D4',
  'D5',
  'D6',
  'D7',
  'D8',
] as const;

export const StepStatus = [
  'TODO',
  'IN_PROGRESS',
  'DONE',
  'BLOCKED',
] as const;

export const DocumentType = [
  'CONTROL_PLAN',
  'WORK_INSTRUCTION',
  'AUDIT_REPORT',
  'SUPPLIER_CERT',
  'CSR',
  'PFMEA',
  'SOP',
  'STANDARD',
] as const;

export const EvidenceKind = [
  'IMAGE',
  'PDF',
  'LOG',
  'MEASUREMENT',
  'SIGNATURE',
  'SCREENSHOT',
] as const;

export const LotStatus = [
  'IN_PROCESS',
  'RELEASED',
  'HOLD',
  'REJECTED',
  'RECALLED',
] as const;

export const NodeKind = [
  'LOT',
  'PART',
  'SUPPLIER',
  'PROCESS',
  'TEST',
  'AUDIT',
  'DOCUMENT',
  'FINDING',
] as const;

export const EdgeRelation = [
  'SUPPLIED_BY',
  'PART_OF',
  'TESTED_IN',
  'AUDITED_BY',
  'DERIVED_FROM',
] as const;

export const SuggestionKind = [
  'ROOT_CAUSE',
  'DEFECT_CLASS',
  'CAPA_DRAFT',
  'CSR_GAP',
  'DOC_ANSWER',
  'ANOMALY',
] as const;

export const SuggestionSubjectType = [
  'Finding',
  'Nonconformity',
  'VisionInspection',
  'Lot',
  'AuditProgram',
] as const;

export const GapStatus = ['OPEN', 'RESOLVED', 'RISK_ACCEPTED'] as const;

export const SiteKind = [
  'PRODUCTION_LINE',
  'WAREHOUSE',
  'LAB',
  'OFFICE',
] as const;

// ---------- Union types ----------

export type UserRole = (typeof UserRole)[number];
export type Locale = (typeof Locale)[number];
export type ProductStatus = (typeof ProductStatus)[number];
export type TisaxStatus = (typeof TisaxStatus)[number];
export type ProductSupplierRole = (typeof ProductSupplierRole)[number];
export type ProgramStatus = (typeof ProgramStatus)[number];
export type PlanStatus = (typeof PlanStatus)[number];
export type RunStatus = (typeof RunStatus)[number];
export type RunResult = (typeof RunResult)[number];
export type ChecklistKind = (typeof ChecklistKind)[number];
export type ChecklistResponse = (typeof ChecklistResponse)[number];
export type VdaCategory = (typeof VdaCategory)[number];
export type Severity = (typeof Severity)[number];
export type DefectClass = (typeof DefectClass)[number];
export type FindingStatus = (typeof FindingStatus)[number];
export type NcStatus = (typeof NcStatus)[number];
export type CapaStatus = (typeof CapaStatus)[number];
export type EightDStep = (typeof EightDStep)[number];
export type StepStatus = (typeof StepStatus)[number];
export type DocumentType = (typeof DocumentType)[number];
export type EvidenceKind = (typeof EvidenceKind)[number];
export type LotStatus = (typeof LotStatus)[number];
export type NodeKind = (typeof NodeKind)[number];
export type EdgeRelation = (typeof EdgeRelation)[number];
export type SuggestionKind = (typeof SuggestionKind)[number];
export type SuggestionSubjectType = (typeof SuggestionSubjectType)[number];
export type GapStatus = (typeof GapStatus)[number];
export type SiteKind = (typeof SiteKind)[number];

// ---------- Label maps (it primary, en secondary) ----------

type LabelMap<T extends readonly string[]> = Record<
  T[number],
  { it: string; en: string }
>;

export const UserRoleLabel: LabelMap<typeof UserRole> = {
  ADMIN: { it: 'Amministratore', en: 'Administrator' },
  AUDITOR: { it: 'Auditor', en: 'Auditor' },
  QUALITY_MGR: { it: 'Responsabile Qualità', en: 'Quality Manager' },
  SUPPLIER_MGR: { it: 'Responsabile Fornitori', en: 'Supplier Manager' },
  VIEWER: { it: 'Visualizzatore', en: 'Viewer' },
};

export const ProductStatusLabel: LabelMap<typeof ProductStatus> = {
  SERIAL: { it: 'Serie', en: 'Serial' },
  PPAP: { it: 'PPAP', en: 'PPAP' },
  PRE_SERIAL: { it: 'Pre-serie', en: 'Pre-series' },
  EOL: { it: 'Fine vita', en: 'End of Life' },
  SUSPENDED: { it: 'Sospeso', en: 'Suspended' },
};

export const TisaxStatusLabel: LabelMap<typeof TisaxStatus> = {
  ACTIVE: { it: 'Attivo', en: 'Active' },
  EXPIRING: { it: 'In scadenza', en: 'Expiring' },
  EXPIRED: { it: 'Scaduto', en: 'Expired' },
  NONE: { it: 'Nessuno', en: 'None' },
};

export const ProductSupplierRoleLabel: LabelMap<typeof ProductSupplierRole> = {
  PRIMARY: { it: 'Primario', en: 'Primary' },
  SECONDARY: { it: 'Secondario', en: 'Secondary' },
  SUB_COMPONENT: { it: 'Sotto-componente', en: 'Sub-component' },
};

export const ProgramStatusLabel: LabelMap<typeof ProgramStatus> = {
  DRAFT: { it: 'Bozza', en: 'Draft' },
  APPROVED: { it: 'Approvato', en: 'Approved' },
  EXECUTING: { it: 'In esecuzione', en: 'Executing' },
  CLOSED: { it: 'Chiuso', en: 'Closed' },
};

export const PlanStatusLabel: LabelMap<typeof PlanStatus> = {
  PLANNED: { it: 'Pianificato', en: 'Planned' },
  IN_PROGRESS: { it: 'In corso', en: 'In progress' },
  DONE: { it: 'Completato', en: 'Done' },
  CANCELLED: { it: 'Annullato', en: 'Cancelled' },
};

export const RunStatusLabel: LabelMap<typeof RunStatus> = {
  SCHEDULED: { it: 'Programmato', en: 'Scheduled' },
  IN_PROGRESS: { it: 'In corso', en: 'In progress' },
  REPORTED: { it: 'Riportato', en: 'Reported' },
  SIGNED: { it: 'Firmato', en: 'Signed' },
  CANCELLED: { it: 'Annullato', en: 'Cancelled' },
};

export const RunResultLabel: LabelMap<typeof RunResult> = {
  PASS: { it: 'Conforme', en: 'Pass' },
  PASS_WITH_FINDINGS: {
    it: 'Conforme con rilievi',
    en: 'Pass with findings',
  },
  FAIL: { it: 'Non conforme', en: 'Fail' },
};

export const ChecklistKindLabel: LabelMap<typeof ChecklistKind> = {
  TEMPLATE: { it: 'Modello', en: 'Template' },
  INSTANCE: { it: 'Istanza', en: 'Instance' },
};

export const ChecklistResponseLabel: LabelMap<typeof ChecklistResponse> = {
  OK: { it: 'OK', en: 'OK' },
  NOK: { it: 'NOK', en: 'NOK' },
  'N/A': { it: 'N/D', en: 'N/A' },
};

export const VdaCategoryLabel: LabelMap<typeof VdaCategory> = {
  DIMENSIONAL: { it: 'Dimensionale', en: 'Dimensional' },
  FUNCTIONAL: { it: 'Funzionale', en: 'Functional' },
  MATERIAL: { it: 'Materiale', en: 'Material' },
  PACKAGING: { it: 'Imballaggio', en: 'Packaging' },
  LABELING: { it: 'Etichettatura', en: 'Labeling' },
  DOCUMENTATION: { it: 'Documentazione', en: 'Documentation' },
  SAFETY: { it: 'Sicurezza', en: 'Safety' },
  TRACEABILITY: { it: 'Tracciabilità', en: 'Traceability' },
};

export const SeverityLabel: LabelMap<typeof Severity> = {
  CRITICAL: { it: 'Critica', en: 'Critical' },
  MAJOR: { it: 'Maggiore', en: 'Major' },
  MINOR: { it: 'Minore', en: 'Minor' },
};

export const DefectClassLabel: LabelMap<typeof DefectClass> = {
  A: { it: 'Classe A', en: 'Class A' },
  B: { it: 'Classe B', en: 'Class B' },
  C: { it: 'Classe C', en: 'Class C' },
};

export const FindingStatusLabel: LabelMap<typeof FindingStatus> = {
  OPEN: { it: 'Aperto', en: 'Open' },
  IN_PROGRESS: { it: 'In corso', en: 'In progress' },
  CLOSED: { it: 'Chiuso', en: 'Closed' },
  REJECTED: { it: 'Respinto', en: 'Rejected' },
};

export const NcStatusLabel: LabelMap<typeof NcStatus> = {
  OPEN: { it: 'Aperta', en: 'Open' },
  CONTAINMENT: { it: 'Contenimento', en: 'Containment' },
  RCA: { it: 'Analisi causa radice', en: 'Root cause analysis' },
  CAPA: { it: 'CAPA', en: 'CAPA' },
  VERIFICATION: { it: 'Verifica', en: 'Verification' },
  CLOSED: { it: 'Chiusa', en: 'Closed' },
};

export const CapaStatusLabel: LabelMap<typeof CapaStatus> = {
  OPEN: { it: 'Aperta', en: 'Open' },
  IN_PROGRESS: { it: 'In corso', en: 'In progress' },
  VERIFIED: { it: 'Verificata', en: 'Verified' },
  CLOSED: { it: 'Chiusa', en: 'Closed' },
  REOPENED: { it: 'Riaperta', en: 'Reopened' },
};

export const EightDStepLabel: LabelMap<typeof EightDStep> = {
  D1: { it: 'D1 — Team', en: 'D1 — Team' },
  D2: { it: 'D2 — Descrizione problema', en: 'D2 — Problem description' },
  D3: {
    it: 'D3 — Azioni di contenimento',
    en: 'D3 — Containment actions',
  },
  D4: { it: 'D4 — Causa radice', en: 'D4 — Root cause' },
  D5: { it: 'D5 — Azioni correttive', en: 'D5 — Corrective actions' },
  D6: {
    it: 'D6 — Implementazione azioni',
    en: 'D6 — Implement actions',
  },
  D7: { it: 'D7 — Prevenzione ricorrenza', en: 'D7 — Prevent recurrence' },
  D8: {
    it: 'D8 — Riconoscimento team',
    en: 'D8 — Team recognition',
  },
};

export const StepStatusLabel: LabelMap<typeof StepStatus> = {
  TODO: { it: 'Da fare', en: 'To do' },
  IN_PROGRESS: { it: 'In corso', en: 'In progress' },
  DONE: { it: 'Completato', en: 'Done' },
  BLOCKED: { it: 'Bloccato', en: 'Blocked' },
};

export const DocumentTypeLabel: LabelMap<typeof DocumentType> = {
  CONTROL_PLAN: { it: 'Piano di controllo', en: 'Control plan' },
  WORK_INSTRUCTION: { it: 'Istruzione di lavoro', en: 'Work instruction' },
  AUDIT_REPORT: { it: 'Report di audit', en: 'Audit report' },
  SUPPLIER_CERT: {
    it: 'Certificato fornitore',
    en: 'Supplier certificate',
  },
  CSR: {
    it: 'Requisito cliente (CSR)',
    en: 'Customer-specific requirement',
  },
  PFMEA: { it: 'PFMEA', en: 'PFMEA' },
  SOP: {
    it: 'Procedura operativa',
    en: 'Standard operating procedure',
  },
  STANDARD: { it: 'Norma', en: 'Standard' },
};

export const EvidenceKindLabel: LabelMap<typeof EvidenceKind> = {
  IMAGE: { it: 'Immagine', en: 'Image' },
  PDF: { it: 'PDF', en: 'PDF' },
  LOG: { it: 'Log', en: 'Log' },
  MEASUREMENT: { it: 'Misurazione', en: 'Measurement' },
  SIGNATURE: { it: 'Firma', en: 'Signature' },
  SCREENSHOT: { it: 'Screenshot', en: 'Screenshot' },
};

export const LotStatusLabel: LabelMap<typeof LotStatus> = {
  IN_PROCESS: { it: 'In produzione', en: 'In process' },
  RELEASED: { it: 'Rilasciato', en: 'Released' },
  HOLD: { it: 'Bloccato', en: 'Hold' },
  REJECTED: { it: 'Respinto', en: 'Rejected' },
  RECALLED: { it: 'Richiamato', en: 'Recalled' },
};

export const NodeKindLabel: LabelMap<typeof NodeKind> = {
  LOT: { it: 'Lotto', en: 'Lot' },
  PART: { it: 'Parte', en: 'Part' },
  SUPPLIER: { it: 'Fornitore', en: 'Supplier' },
  PROCESS: { it: 'Processo', en: 'Process' },
  TEST: { it: 'Test', en: 'Test' },
  AUDIT: { it: 'Audit', en: 'Audit' },
  DOCUMENT: { it: 'Documento', en: 'Document' },
  FINDING: { it: 'Rilievo', en: 'Finding' },
};

export const EdgeRelationLabel: LabelMap<typeof EdgeRelation> = {
  SUPPLIED_BY: { it: 'Fornito da', en: 'Supplied by' },
  PART_OF: { it: 'Parte di', en: 'Part of' },
  TESTED_IN: { it: 'Testato in', en: 'Tested in' },
  AUDITED_BY: { it: 'Auditato da', en: 'Audited by' },
  DERIVED_FROM: { it: 'Derivato da', en: 'Derived from' },
};

export const SuggestionKindLabel: LabelMap<typeof SuggestionKind> = {
  ROOT_CAUSE: { it: 'Causa radice', en: 'Root cause' },
  DEFECT_CLASS: { it: 'Classe difetto', en: 'Defect class' },
  CAPA_DRAFT: { it: 'Bozza CAPA', en: 'CAPA draft' },
  CSR_GAP: { it: 'Gap CSR', en: 'CSR gap' },
  DOC_ANSWER: { it: 'Risposta documentale', en: 'Document answer' },
  ANOMALY: { it: 'Anomalia', en: 'Anomaly' },
};

export const GapStatusLabel: LabelMap<typeof GapStatus> = {
  OPEN: { it: 'Aperto', en: 'Open' },
  RESOLVED: { it: 'Risolto', en: 'Resolved' },
  RISK_ACCEPTED: { it: 'Rischio accettato', en: 'Risk accepted' },
};

export const SiteKindLabel: LabelMap<typeof SiteKind> = {
  PRODUCTION_LINE: { it: 'Linea di produzione', en: 'Production line' },
  WAREHOUSE: { it: 'Magazzino', en: 'Warehouse' },
  LAB: { it: 'Laboratorio', en: 'Lab' },
  OFFICE: { it: 'Ufficio', en: 'Office' },
};

// ---------- Helpers ----------

/**
 * Resolve a localized label for any enum value, falling back gracefully.
 * The `map` parameter is any of the `*Label` exports above.
 */
export function t<M extends Record<string, { it: string; en: string }>>(
  map: M,
  value: keyof M | string,
  locale: Locale = 'it',
): string {
  const entry = (map as Record<string, { it: string; en: string } | undefined>)[
    value as string
  ];
  if (!entry) return String(value);
  return entry[locale] ?? entry.it ?? String(value);
}

/**
 * Centralised i18n key builder for enum values — mirrors the `enum.*.*`
 * convention used by next-intl so UI code can pick between label maps
 * (cheap) and message keys (full i18n pipeline).
 */
export function enumKey(group: string, value: string): string {
  return `enum.${group}.${value}`;
}
