I have sufficient context on the domain, stack, and project layout. The task tracking reminder isn't relevant for a single-shot planning task, so I'll proceed directly with producing the comprehensive backend plan.

I cannot write the plan to `.claude/plans/backend-plan.md` in read-only mode, so here is the full plan as my response text for the orchestrator to persist:

---

# Backend Plan — AI Quality & Audit Companion (VDA 6.5)

**Stack:** Next.js 15 (App Router) · TypeScript strict · Prisma 5 + SQLite · Zod 3 · next-intl · server actions · Node runtime
**Project root:** `/Users/emidiodellapietra/tool for massimo plavsic/`
**Path alias:** `@/*` → `./src/*`
**DB file:** `./dev.db`

Design principles enforced everywhere:

1. **Evidence-first, human-in-the-loop.** AI never finalises findings, NCs, CAPAs, escalations or CSR statements. Every AI output is persisted as an `AiSuggestion` row that must be reviewed by a human before it changes state on any audit-relevant entity.
2. **Audit-trail integrity.** Every mutating server action writes to `ActivityLog`. Audit packages are hashed + timestamped and marked WORM (read-only after sign).
3. **Deterministic demo.** Seed uses a fixed PRNG seed so vision defects, SPC anomalies, risk scores and embeddings are reproducible across runs. All "AI" functions read deterministic mock data from the DB — no external API calls.
4. **i18n by default.** Every user-visible string goes through `next-intl` keys (DE primary, EN secondary). Enum labels translated via message keys, not column values.
5. **VDA 6.5 / IATF 16949 clause alignment.** Findings, checklist items and audit runs carry explicit clause refs (IATF 9.2.2.4, VDA 6.5 §§, CSR IDs). These are first-class strings, not free text.

---

## 1. Complete `prisma/schema.prisma`

```prisma
// prisma/schema.prisma
// AI Quality & Audit Companion — VDA 6.5 / IATF 16949 backend
// Target: SQLite (dev). Enums represented as string constants because SQLite
// does not support native enums in Prisma; we emulate via TypeScript union types
// in src/lib/enums.ts and validate at the Zod boundary.

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

// ---------- IDENTITY & ACCESS ----------

model User {
  id             String    @id @default(cuid())
  email          String    @unique
  name           String
  role           String    // UserRole: ADMIN | AUDITOR | QUALITY_MGR | SUPPLIER_MGR | VIEWER
  locale         String    @default("de") // "de" | "en"
  department     String?   // e.g. "Quality", "Supplier Quality", "Production"
  plantCode      String?   // e.g. "WOB", "ING", "LEI"
  certifications String?   // JSON array: ["VDA6.5 Auditor", "IATF Lead", "ISO 19011"]
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  auditsOwned    AuditRun[]      @relation("AuditLead")
  auditsAssigned AuditRun[]      @relation("AuditAssignees")
  findings       Finding[]       @relation("FindingAuthor")
  ncsOwned       Nonconformity[] @relation("NcOwner")
  capaSteps      CapaStep[]      @relation("CapaStepOwner")
  reviewedAi     AiSuggestion[]  @relation("AiReviewer")
  packagesSigned AuditPackage[]  @relation("PackageSigner")
  activity       ActivityLog[]

  @@index([role])
  @@index([plantCode])
}

// ---------- CUSTOMER / OEM ----------

model Customer {
  id              String                @id @default(cuid())
  name            String                @unique // "Volkswagen AG", "BMW Group", ...
  code            String                @unique // "VW", "BMW", "MB", "AUDI", "POR"
  headquartersCity String
  country         String                @default("DE")
  contractOwner   String?               // internal account manager name
  createdAt       DateTime              @default(now())

  requirements    CustomerRequirement[]
  products        Product[]

  @@index([code])
}

// OEM-specific rules (CSR = Customer-Specific Requirement)
// Example: VW requires VDA 6.5 product audits at least annually per serial product,
// and the audit must be anchored in the product Control Plan.
model CustomerRequirement {
  id                    String    @id @default(cuid())
  customerId            String
  customer              Customer  @relation(fields: [customerId], references: [id], onDelete: Cascade)
  csrId                 String    // OEM-issued identifier, e.g. "VW-FormelQ-PA-2023-07"
  title                 String
  description           String
  clauseRefs            String    // JSON array: ["IATF 9.2.2.4", "VDA 6.5 §5"]
  auditFrequencyMonths  Int       // 12 = annual
  controlPlanRequired   Boolean   @default(true)
  escalationClasses     String    // JSON array: ["A","B"] or ["A","B","systemic_C"]
  effectiveFrom         DateTime
  effectiveUntil        DateTime?
  documentId            String?   // link to the canonical CSR PDF in Document
  document              Document? @relation(fields: [documentId], references: [id])
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  programs              AuditProgram[]
  gapFindings           CsrGap[]

  @@unique([customerId, csrId])
  @@index([customerId])
}

// ---------- PRODUCT & SUPPLY CHAIN ----------

model Product {
  id                String     @id @default(cuid())
  partNumber        String     @unique        // "VW-8K0907468G", "BMW-9876-Axle-R1"
  family            String                    // "Brake Caliper", "ECU Housing", "Harness"
  description       String
  customerId        String
  customer          Customer   @relation(fields: [customerId], references: [id])
  productionLine    String                    // "Line-04 Wolfsburg", "MZ-Line-02"
  plantCode         String
  status            String                    // ProductStatus: SERIAL | PPAP | PRE_SERIAL | EOL | SUSPENDED
  safetyRelevant    Boolean    @default(false)
  regulated         Boolean    @default(false) // triggers UNECE R155/R156 scope flag
  controlPlanRef    String?                   // "CP-VW-8K0907468G-v4"
  controlPlanDocId  String?
  controlPlanDoc    Document?  @relation("ProductControlPlan", fields: [controlPlanDocId], references: [id])
  createdAt         DateTime   @default(now())
  updatedAt         DateTime   @updatedAt

  suppliers         ProductSupplier[]
  plans             AuditPlan[]
  runs              AuditRun[]
  lots              Lot[]
  visions           VisionInspection[]

  @@index([customerId])
  @@index([plantCode])
  @@index([family])
}

model Supplier {
  id              String    @id @default(cuid())
  name            String    @unique // "Schaeffler AG", "Bosch Stuttgart", ...
  code            String    @unique // "SUP-0001"
  tier            Int       // 1, 2, 3
  country         String    @default("DE")
  city            String
  tisaxStatus     String    // TisaxStatus: ACTIVE | EXPIRING | EXPIRED | NONE
  tisaxLabel      String?   // "TISAX AL3"
  tisaxExpiresAt  DateTime?
  iatfCertified   Boolean   @default(false)
  iso9001         Boolean   @default(true)
  riskScore       Int       // 0..100, computed via calculateSupplierRisk()
  riskLastComputedAt DateTime?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  products        ProductSupplier[]
  certificates    Document[]        @relation("SupplierCertificates")
  lots            Lot[]

  @@index([tier])
  @@index([riskScore])
}

model ProductSupplier {
  productId   String
  supplierId  String
  product     Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  supplier    Supplier @relation(fields: [supplierId], references: [id], onDelete: Cascade)
  sinceDate   DateTime
  role        String   // "PRIMARY" | "SECONDARY" | "SUB_COMPONENT"

  @@id([productId, supplierId])
}

// ---------- AUDIT PROGRAM / PLAN / RUN ----------

model AuditProgram {
  id              String                @id @default(cuid())
  name            String                // "VW 2026 Product Audits — Line 04"
  year            Int
  customerId      String?
  customer        Customer?             @relation(fields: [customerId], references: [id])
  csrId           String?
  csr             CustomerRequirement?  @relation(fields: [csrId], references: [id])
  clauseRefs      String                // JSON: ["IATF 9.2.2.4", "VDA 6.5"]
  riskBasis       String                // JSON: { method: "FMEA", weights: {...} }
  status          String                // ProgramStatus: DRAFT | APPROVED | EXECUTING | CLOSED
  createdAt       DateTime              @default(now())
  updatedAt       DateTime              @updatedAt

  plans           AuditPlan[]
  csrGaps         CsrGap[]

  @@index([year])
  @@index([customerId])
}

model AuditPlan {
  id               String        @id @default(cuid())
  programId        String
  program          AuditProgram  @relation(fields: [programId], references: [id], onDelete: Cascade)
  productId        String
  product          Product       @relation(fields: [productId], references: [id])
  scheduledFor     DateTime
  frequencyMonths  Int           // derived from CSR or risk (usually 12)
  scope            String        // JSON: { includesPackaging: true, dimensional: true, functional: true, material: true }
  samplePlan       String        // JSON: { strategy: "AQL", lotSize: 500, sampleSize: 20 }
  status           String        // PlanStatus: PLANNED | IN_PROGRESS | DONE | CANCELLED
  createdAt        DateTime      @default(now())

  runs             AuditRun[]
  checklistItems   ChecklistItem[] // planned (template instances)

  @@index([scheduledFor])
  @@index([status])
}

model AuditRun {
  id                String        @id @default(cuid())
  planId            String
  plan              AuditPlan     @relation(fields: [planId], references: [id], onDelete: Cascade)
  productId         String
  product           Product       @relation(fields: [productId], references: [id])
  leadAuditorId     String
  leadAuditor       User          @relation("AuditLead", fields: [leadAuditorId], references: [id])
  assignees         User[]        @relation("AuditAssignees")
  startedAt         DateTime?
  completedAt       DateTime?
  status            String        // RunStatus: SCHEDULED | IN_PROGRESS | REPORTED | SIGNED | CANCELLED
  overallResult     String?       // RunResult: PASS | PASS_WITH_FINDINGS | FAIL
  summary           String?
  clauseRefs        String        // JSON array of clauses actually exercised
  riskScore         Int?          // 0..100 at run start
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt

  items             ChecklistItem[]
  findings          Finding[]
  package           AuditPackage?

  @@index([planId])
  @@index([status])
}

// ---------- CHECKLIST (TEMPLATE + INSTANCE) ----------

// Template items are organisation-level, reusable across runs.
// Instance items (planId or runId set) are concrete executions.
model ChecklistItem {
  id             String     @id @default(cuid())
  kind           String     // ChecklistKind: TEMPLATE | INSTANCE
  templateId     String?    // if INSTANCE, references the TEMPLATE row it was cloned from
  planId         String?
  plan           AuditPlan? @relation(fields: [planId], references: [id], onDelete: Cascade)
  runId          String?
  run            AuditRun?  @relation(fields: [runId], references: [id], onDelete: Cascade)

  sequence       Int        // ordering within checklist
  category       String     // VdaCategory: DIMENSIONAL | FUNCTIONAL | MATERIAL | PACKAGING | LABELING | DOCUMENTATION | SAFETY | TRACEABILITY
  clauseRef      String     // "VDA 6.5 §5.2", "IATF 9.2.2.4"
  question       String     // bilingual key or raw text
  questionKey    String?    // i18n key: "checklist.dimensional.q01"
  severity       String     // Severity: CRITICAL | MAJOR | MINOR
  expectedAnswer String?    // "within tolerance ±0.05"
  response       String?    // "OK" | "NOK" | "N/A"
  responseNote   String?
  evidenceIds    String     @default("[]") // JSON array of Evidence.id
  scoredAt       DateTime?

  findings       Finding[]

  @@index([kind])
  @@index([category])
  @@index([runId])
}

// ---------- FINDINGS, NONCONFORMITIES, CAPA ----------

model Finding {
  id                String        @id @default(cuid())
  runId             String
  run               AuditRun      @relation(fields: [runId], references: [id], onDelete: Cascade)
  checklistItemId   String?
  checklistItem     ChecklistItem? @relation(fields: [checklistItemId], references: [id])
  authorId          String
  author            User          @relation("FindingAuthor", fields: [authorId], references: [id])
  title             String
  description       String
  classification    String        // DefectClass: A | B | C
  severity          String        // Severity: CRITICAL | MAJOR | MINOR
  clauseRef         String        // "IATF 9.2.2.4", "VDA 6.5 §5.3"
  status            String        // FindingStatus: OPEN | IN_PROGRESS | CLOSED | REJECTED
  evidenceIds       String        @default("[]") // JSON array of Evidence.id
  aiSuggested       Boolean       @default(false) // audit trail: was class suggested by AI?
  aiConfidence      Float?
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt

  nonconformity     Nonconformity?

  @@index([runId])
  @@index([classification])
  @@index([status])
}

model Nonconformity {
  id             String       @id @default(cuid())
  findingId      String       @unique
  finding        Finding      @relation(fields: [findingId], references: [id], onDelete: Cascade)
  ncNumber       String       @unique // "NC-2026-00042"
  ownerId        String
  owner          User         @relation("NcOwner", fields: [ownerId], references: [id])
  classification String       // DefectClass
  escalated      Boolean      @default(false)
  escalatedAt    DateTime?
  escalationNote String?
  status         String       // NcStatus: OPEN | CONTAINMENT | RCA | CAPA | VERIFICATION | CLOSED
  containment    String?      // immediate containment actions
  linkedLotIds   String       @default("[]") // JSON array of Lot.id for traceability
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt

  capa           CapaAction?
}

// 8D CAPA — one per NC. Steps D1..D8 live in CapaStep.
model CapaAction {
  id                String      @id @default(cuid())
  ncId              String      @unique
  nc                Nonconformity @relation(fields: [ncId], references: [id], onDelete: Cascade)
  openedAt          DateTime    @default(now())
  targetCloseAt     DateTime?
  actualCloseAt     DateTime?
  effectivenessVerifiedAt DateTime?
  effectivenessScore Float?     // post-fix defect rate reduction
  status            String      // CapaStatus: OPEN | IN_PROGRESS | VERIFIED | CLOSED | REOPENED

  steps             CapaStep[]
}

model CapaStep {
  id          String     @id @default(cuid())
  capaId      String
  capa        CapaAction @relation(fields: [capaId], references: [id], onDelete: Cascade)
  step        String     // EightDStep: D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8
  title       String
  description String
  ownerId     String?
  owner       User?      @relation("CapaStepOwner", fields: [ownerId], references: [id])
  dueAt       DateTime?
  doneAt      DateTime?
  status      String     // StepStatus: TODO | IN_PROGRESS | DONE | BLOCKED
  evidenceIds String     @default("[]")

  @@unique([capaId, step])
  @@index([capaId])
}

// ---------- DOCUMENTS, CHUNKS, EMBEDDINGS, EVIDENCE ----------

model Document {
  id              String            @id @default(cuid())
  type            String            // DocumentType: CONTROL_PLAN | WORK_INSTRUCTION | AUDIT_REPORT | SUPPLIER_CERT | CSR | PFMEA | SOP | STANDARD
  title           String
  reference       String            @unique // "CP-VW-8K0907468G-v4", "CSR-VW-FQ-2023-07"
  version         String            // "4.0"
  effectiveFrom   DateTime
  effectiveUntil  DateTime?
  locale          String            @default("de")
  filePath        String?           // virtual path; actual blob stored in /public/mock-docs/ in demo
  storageHash     String            // sha256 of canonical text content
  mimeType        String            @default("application/pdf")
  supplierId      String?
  supplier        Supplier?         @relation("SupplierCertificates", fields: [supplierId], references: [id])
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt

  chunks          DocumentChunk[]
  csrLinks        CustomerRequirement[]
  asControlPlanFor Product[]        @relation("ProductControlPlan")

  @@index([type])
  @@index([reference])
}

model DocumentChunk {
  id           String    @id @default(cuid())
  documentId   String
  document     Document  @relation(fields: [documentId], references: [id], onDelete: Cascade)
  sequence     Int
  text         String
  tokens       Int
  pageFrom     Int?
  pageTo       Int?
  headingPath  String?   // "2 > 2.1 > Produktaudit"
  embedding    String    // JSON array of Float — stubbed 16-dim deterministic vector
  createdAt    DateTime  @default(now())

  @@index([documentId])
}

model Evidence {
  id            String    @id @default(cuid())
  kind          String    // EvidenceKind: IMAGE | PDF | LOG | MEASUREMENT | SIGNATURE | SCREENSHOT
  label         String
  path          String    // virtual path
  sha256        String    // content hash
  worm          Boolean   @default(false) // locked after audit package signing
  capturedAt    DateTime  @default(now())
  capturedById  String?
  metadata      String    @default("{}") // JSON

  @@index([kind])
  @@index([sha256])
}

// ---------- LOTS, TEST RESULTS, SPC ----------

model Lot {
  id            String        @id @default(cuid())
  lotNumber     String        @unique // "L-2026-04-17-0042"
  productId     String
  product       Product       @relation(fields: [productId], references: [id])
  supplierId    String?
  supplier      Supplier?     @relation(fields: [supplierId], references: [id])
  quantity      Int
  producedAt    DateTime
  releasedAt    DateTime?
  status        String        // LotStatus: IN_PROCESS | RELEASED | HOLD | REJECTED | RECALLED
  traceabilityDepth Int       @default(1) // how many supplier tiers resolved

  results       TestResult[]
  visions       VisionInspection[]

  @@index([productId])
  @@index([supplierId])
  @@index([producedAt])
}

model TestResult {
  id            String    @id @default(cuid())
  lotId         String
  lot           Lot       @relation(fields: [lotId], references: [id], onDelete: Cascade)
  characteristic String   // "shaft_diameter_mm", "torque_nm", "resistance_ohm"
  unit          String    // "mm", "Nm", "Ω"
  value         Float
  usl           Float     // upper spec limit
  lsl           Float     // lower spec limit
  target        Float?
  sigma         Float?    // process sigma at capture
  pass          Boolean
  measuredAt    DateTime
  instrumentId  String?   // "CMM-01", "TORQUE-BENCH-07"
  operatorId    String?

  @@index([lotId])
  @@index([characteristic])
  @@index([measuredAt])
}

// ---------- TRACEABILITY GRAPH ----------

model TraceabilityNode {
  id         String   @id @default(cuid())
  kind       String   // NodeKind: LOT | PART | SUPPLIER | PROCESS | TEST | AUDIT | DOCUMENT | FINDING
  refId      String   // id of the underlying row
  label      String
  metadata   String   @default("{}") // JSON
  createdAt  DateTime @default(now())

  outgoing   TraceabilityEdge[] @relation("EdgeFrom")
  incoming   TraceabilityEdge[] @relation("EdgeTo")

  @@unique([kind, refId])
  @@index([kind])
}

model TraceabilityEdge {
  id        String           @id @default(cuid())
  fromId    String
  from      TraceabilityNode @relation("EdgeFrom", fields: [fromId], references: [id], onDelete: Cascade)
  toId      String
  to        TraceabilityNode @relation("EdgeTo", fields: [toId], references: [id], onDelete: Cascade)
  relation  String           // "SUPPLIED_BY", "PART_OF", "TESTED_IN", "AUDITED_BY", "DERIVED_FROM"
  weight    Float            @default(1.0)
  createdAt DateTime         @default(now())

  @@index([fromId])
  @@index([toId])
  @@index([relation])
}

// ---------- VISION & ANOMALY ----------

model VisionInspection {
  id                String    @id @default(cuid())
  productId         String
  product           Product   @relation(fields: [productId], references: [id])
  lotId             String?
  lot               Lot?      @relation(fields: [lotId], references: [id])
  imagePath         String    // e.g. "/mock-vision/line-04/0042.jpg"
  imageSha256       String
  capturedAt        DateTime  @default(now())
  station           String    // "EOL-Cam-1", "Packaging-Vision-2"
  overallDefectClass String?  // DefectClass: A | B | C | null (OK)
  confidence        Float     // 0..1
  detections        String    // JSON: [{ bbox:[x,y,w,h], label, class:"A|B|C", confidence }]
  reviewedById      String?
  reviewedAt        DateTime?
  humanAgrees       Boolean?  // human review outcome

  @@index([productId])
  @@index([lotId])
  @@index([overallDefectClass])
}

// ---------- CSR GAP ANALYSIS ----------

model CsrGap {
  id             String              @id @default(cuid())
  programId      String
  program        AuditProgram        @relation(fields: [programId], references: [id], onDelete: Cascade)
  csrId          String
  csr            CustomerRequirement @relation(fields: [csrId], references: [id], onDelete: Cascade)
  requirement    String              // "Annual product audit anchored in Control Plan"
  evidenceRefIds String              @default("[]") // JSON array of Evidence.id
  status         String              // GapStatus: OPEN | RESOLVED | RISK_ACCEPTED
  severity       String              // Severity
  notes          String?
  detectedAt     DateTime            @default(now())
  resolvedAt     DateTime?

  @@index([programId])
  @@index([status])
}

// ---------- AI SUGGESTIONS (ASSISTIVE ONLY) ----------

model AiSuggestion {
  id            String    @id @default(cuid())
  kind          String    // SuggestionKind: ROOT_CAUSE | DEFECT_CLASS | CAPA_DRAFT | CSR_GAP | DOC_ANSWER | ANOMALY
  subjectType   String    // "Finding" | "Nonconformity" | "VisionInspection" | "Lot" | "AuditProgram"
  subjectId     String
  payload       String    // JSON: kind-specific structured output
  citations     String    @default("[]") // JSON: [{ documentId, chunkId, quote, pageFrom, pageTo }]
  confidence    Float     // 0..1
  rationale     String?   // human-readable explanation
  reviewedById  String?
  reviewer      User?     @relation("AiReviewer", fields: [reviewedById], references: [id])
  reviewedAt    DateTime?
  accepted      Boolean?
  createdAt     DateTime  @default(now())

  @@index([kind])
  @@index([subjectType, subjectId])
}

// ---------- AUDIT PACKAGE (EXPORT, SIGNED, WORM) ----------

model AuditPackage {
  id            String    @id @default(cuid())
  runId         String    @unique
  run           AuditRun  @relation(fields: [runId], references: [id], onDelete: Cascade)
  version       Int       @default(1)
  manifest      String    // JSON: { documents:[], evidence:[], findings:[], ncs:[], csrMappings:[] }
  contentHash   String    // sha256 of manifest (canonical JSON)
  signedAt      DateTime?
  signedById    String?
  signer        User?     @relation("PackageSigner", fields: [signedById], references: [id])
  signature     String?   // HMAC(contentHash, ENV.SIGNING_KEY)
  worm          Boolean   @default(false)
  exportPath    String?   // "/exports/audit-pkg-<id>.zip"
  createdAt     DateTime  @default(now())

  @@index([signedAt])
}

// ---------- ACTIVITY LOG (AUDIT TRAIL) ----------

model ActivityLog {
  id         String   @id @default(cuid())
  actorId    String?
  actor      User?    @relation(fields: [actorId], references: [id])
  action     String   // "audit.run.start", "finding.create", "capa.step.done", "package.sign", ...
  entityType String   // e.g. "AuditRun"
  entityId   String
  diff       String?  // JSON before/after
  ip         String?
  userAgent  String?
  createdAt  DateTime @default(now())

  @@index([actorId])
  @@index([entityType, entityId])
  @@index([createdAt])
}
```

### 1.1 TypeScript enum mirrors — `src/lib/enums.ts`

Because SQLite lacks native enums, we mirror all string fields as Zod enums and TS unions. One `enums.ts` is the single source of truth imported by Zod schemas and UI code.

```ts
export const UserRole = ['ADMIN','AUDITOR','QUALITY_MGR','SUPPLIER_MGR','VIEWER'] as const;
export const ProductStatus = ['SERIAL','PPAP','PRE_SERIAL','EOL','SUSPENDED'] as const;
export const TisaxStatus = ['ACTIVE','EXPIRING','EXPIRED','NONE'] as const;
export const ProgramStatus = ['DRAFT','APPROVED','EXECUTING','CLOSED'] as const;
export const PlanStatus = ['PLANNED','IN_PROGRESS','DONE','CANCELLED'] as const;
export const RunStatus = ['SCHEDULED','IN_PROGRESS','REPORTED','SIGNED','CANCELLED'] as const;
export const RunResult = ['PASS','PASS_WITH_FINDINGS','FAIL'] as const;
export const ChecklistKind = ['TEMPLATE','INSTANCE'] as const;
export const VdaCategory = ['DIMENSIONAL','FUNCTIONAL','MATERIAL','PACKAGING','LABELING','DOCUMENTATION','SAFETY','TRACEABILITY'] as const;
export const Severity = ['CRITICAL','MAJOR','MINOR'] as const;
export const DefectClass = ['A','B','C'] as const;
export const FindingStatus = ['OPEN','IN_PROGRESS','CLOSED','REJECTED'] as const;
export const NcStatus = ['OPEN','CONTAINMENT','RCA','CAPA','VERIFICATION','CLOSED'] as const;
export const CapaStatus = ['OPEN','IN_PROGRESS','VERIFIED','CLOSED','REOPENED'] as const;
export const EightDStep = ['D1','D2','D3','D4','D5','D6','D7','D8'] as const;
export const StepStatus = ['TODO','IN_PROGRESS','DONE','BLOCKED'] as const;
export const DocumentType = ['CONTROL_PLAN','WORK_INSTRUCTION','AUDIT_REPORT','SUPPLIER_CERT','CSR','PFMEA','SOP','STANDARD'] as const;
export const EvidenceKind = ['IMAGE','PDF','LOG','MEASUREMENT','SIGNATURE','SCREENSHOT'] as const;
export const LotStatus = ['IN_PROCESS','RELEASED','HOLD','REJECTED','RECALLED'] as const;
export const NodeKind = ['LOT','PART','SUPPLIER','PROCESS','TEST','AUDIT','DOCUMENT','FINDING'] as const;
export const SuggestionKind = ['ROOT_CAUSE','DEFECT_CLASS','CAPA_DRAFT','CSR_GAP','DOC_ANSWER','ANOMALY'] as const;
export const GapStatus = ['OPEN','RESOLVED','RISK_ACCEPTED'] as const;
```

---

## 2. Seed Plan — `prisma/seed.ts`

Deterministic with a fixed PRNG (`mulberry32(0xC0FFEE)`). All timestamps derived from an anchor `NOW = 2026-04-17T10:00:00Z` (today). Implementation sequence, split into phases:

**Counts:**

| Entity | Count | Notes |
|---|---|---|
| `User` | 12 | 1 ADMIN, 4 AUDITORs, 3 QUALITY_MGRs, 2 SUPPLIER_MGRs, 2 VIEWERs |
| `Customer` | 5 | VW, BMW, Mercedes-Benz, Audi, Porsche |
| `CustomerRequirement` | 8 | 2 per major OEM (annual audit + control-plan anchoring + escalation rules) |
| `Supplier` | 15 | Tier-1/2/3 mix |
| `Product` | 24 | ~5 per OEM, realistic part families |
| `ProductSupplier` | ~40 | Primary + 1–2 secondary per product |
| `AuditProgram` | 6 | 1 per OEM + 1 internal cross-cutting |
| `AuditPlan` | 30 | ~5 per program |
| `AuditRun` | 25 | 15 completed, 6 in progress, 4 scheduled |
| `ChecklistItem` TEMPLATE | 40 | 5 per VDA category |
| `ChecklistItem` INSTANCE | ~600 | ~24 items × 25 runs |
| `Finding` | 60 | ~2–3 per completed run, mix A/B/C |
| `Nonconformity` | 30 | half of findings escalate |
| `CapaAction` | 30 | one per NC |
| `CapaStep` | 240 | 8 per CAPA |
| `Document` | 80 | 24 control plans + 8 CSR + 20 work instructions + 15 audit reports + 8 supplier certs + 5 standards |
| `DocumentChunk` | ~1200 | ~15 per doc, each with deterministic 16-dim embedding |
| `Evidence` | 400 | images (180), pdfs (120), logs (60), measurements (40) |
| `Lot` | 300 | ~12 per product over last 90 days |
| `TestResult` | 9000 | ~30 per lot, 3 characteristics |
| `VisionInspection` | 500 | ~2 per lot, 10% NOK |
| `TraceabilityNode` | ~800 | one per lot/part/supplier/run/process/doc/finding |
| `TraceabilityEdge` | ~2000 | PART_OF, SUPPLIED_BY, TESTED_IN, AUDITED_BY, DERIVED_FROM |
| `AuditPackage` | 15 | 1 per SIGNED run |
| `AiSuggestion` | 120 | 2 per finding + anomaly + doc answers |
| `CsrGap` | 12 | some resolved, some open |
| `ActivityLog` | ~500 | covering seeded state changes |

### 2.1 Specific seed values

**German OEMs:**

- Volkswagen AG (code `VW`, Wolfsburg, `WOB`)
- BMW Group (code `BMW`, München, `MUC`)
- Mercedes-Benz AG (code `MB`, Stuttgart, `STR`)
- Audi AG (code `AUDI`, Ingolstadt, `ING`)
- Dr. Ing. h.c. F. Porsche AG (code `POR`, Stuttgart-Zuffenhausen, `ZUF`)

**Suppliers (all DE except where noted):**

Robert Bosch GmbH (Stuttgart), Continental AG (Hannover), ZF Friedrichshafen AG (Friedrichshafen), Schaeffler AG (Herzogenaurach), Mahle GmbH (Stuttgart), Webasto SE (Stockdorf), Knorr-Bremse AG (München), Brose Fahrzeugteile (Coburg), Leoni AG (Nürnberg), Dräxlmaier Group (Vilsbiburg), Hella GmbH (Lippstadt), Infineon Technologies AG (Neubiberg), Marquardt GmbH (Rietheim-Weilheim), Kostal Group (Lüdenscheid), Brose Antriebstechnik (Würzburg).

**Part numbers (realistic German-OEM style):**

- VW: `VW-8K0907468G` (ECU housing), `VW-5Q0614517E` (brake module), `VW-1J0407151C` (control arm), `VW-3Q0615601A` (brake disc), `VW-1K0199262BC` (engine mount).
- BMW: `BMW-34116850839` (brake caliper), `BMW-11518635090` (water pump), `BMW-61359321034` (wiring harness), `BMW-63117304075` (LED module), `BMW-13628570591` (sensor assy).
- MB: `MB-A0009057501` (radar sensor), `MB-A2054501000` (control unit), `MB-A2139056903` (airbag sensor), `MB-A2054400002` (cable loom), `MB-A0004600289` (steering shaft).
- AUDI: `AUDI-4M0907572` (gateway ECU), `AUDI-8V0907379K` (ABS module), `AUDI-8W0941011` (headlight assy), `AUDI-4G0907063A` (BCM), `AUDI-8K0941003AJ` (xenon ballast).
- POR: `POR-99161306100` (charger ECU), `POR-9Y0501351B` (rear axle), `POR-992615301A` (brake rotor), `POR-9Y0907379A` (HV BMS), `POR-971614021D` (master cylinder).

**Product families:** Brake Caliper, Brake Disc, ECU Housing, Gateway Control Unit, Wiring Harness, Radar Sensor, HV Battery Module, LED Headlight, Control Arm, Engine Mount, Airbag Sensor, Master Cylinder.

### 2.2 Users (canonical set)

| Email | Name | Role | Plant |
|---|---|---|---|
| admin@audit.local | Andrea Becker | ADMIN | WOB |
| lead.auditor@audit.local | Stefan Müller | AUDITOR | WOB |
| auditor2@audit.local | Petra Schneider | AUDITOR | MUC |
| auditor3@audit.local | Karl Weber | AUDITOR | STR |
| auditor4@audit.local | Lena Hoffmann | AUDITOR | ING |
| qm1@audit.local | Dr. Johannes Keller | QUALITY_MGR | WOB |
| qm2@audit.local | Michaela Braun | QUALITY_MGR | MUC |
| qm3@audit.local | Thomas Richter | QUALITY_MGR | STR |
| sqm1@audit.local | Markus Fischer | SUPPLIER_MGR | WOB |
| sqm2@audit.local | Birgit Schulz | SUPPLIER_MGR | ING |
| viewer1@audit.local | Oliver Wagner | VIEWER | WOB |
| viewer2@audit.local | Nora Vogel | VIEWER | ZUF |

### 2.3 CSR examples (fully seeded)

- `VW-FormelQ-PA-2023-07`: Annual product audit per VDA 6.5 per serial product; **Control Plan integration required**; escalate A and B classes + systemic Cs within 24h. `auditFrequencyMonths: 12`.
- `BMW-SI-PP-2024-02`: Product audits at least every 6 months for safety-relevant parts; mandatory Evidence Pack export on each run.
- `MB-SQS-QA-2023-11`: Daimler Supplier Quality Standards — product audits per VDA 6.5 + traceability completeness ≥ 99.5%.
- `AUDI-FormelQ-2022-01`: Aligned to VW + additional dimensional audit on safety-critical features.
- `POR-IPN-2023-05`: Porsche Integrated Production Network — VDA 6.5 + packaging/labelling scope; containment within 8h of class A.

### 2.4 VDA 6.5 template checklist (40 items, 5 per category)

Sampled examples:

- DIMENSIONAL: "Hauptmerkmale innerhalb Toleranz laut Zeichnung?" (clause `VDA 6.5 §5.2`).
- FUNCTIONAL: "Funktionsprüfung gemäß Prüfplan bestanden?" (`VDA 6.5 §5.3`).
- MATERIAL: "Materialzertifikat mit Charge verlinkt?" (`IATF 8.6.5`).
- PACKAGING: "Verpackung entspricht Kundenvorgabe (DIN/Kunden-Norm)?" (`VDA 6.5 §5.6`).
- LABELING: "Etikett lesbar und Barcode scanbar?" (`IATF 8.5.2`).
- DOCUMENTATION: "Control Plan Version aktuell verlinkt?" (`IATF 8.5.1`).
- SAFETY: "Produktsicherheitsmerkmale dokumentiert?" (`IATF 4.4.1.2`).
- TRACEABILITY: "Lot/Batch zu Lieferantencharge auflösbar?" (`IATF 8.5.2.1`).

### 2.5 SPC data generation logic

Per lot, 3 characteristics:

```ts
// Pseudo for seed.ts
for (const lot of lots) {
  const charSpecs = lot.product.family === 'Brake Caliper'
    ? [{ name: 'piston_diameter_mm', target: 32.00, usl: 32.05, lsl: 31.95, sigma: 0.015 },
       { name: 'seal_force_N', target: 120, usl: 135, lsl: 105, sigma: 4.0 },
       { name: 'coating_thickness_um', target: 18, usl: 22, lsl: 14, sigma: 1.2 }]
    : /* product-family specific spec tables */;
  for (let i = 0; i < 30; i++) {
    const c = pick(rng, charSpecs);
    // 93% normal, 5% near-limit drift, 2% excursion beyond USL/LSL
    const pick = rng.next();
    const noise = rng.gauss() * c.sigma;
    let value = c.target + noise;
    if (pick > 0.98) value = c.usl + rng.next() * c.sigma * 3; // excursion
    else if (pick > 0.93) value = c.usl - c.sigma * 0.2; // near-limit
    const pass = value >= c.lsl && value <= c.usl;
    results.push({ lotId: lot.id, characteristic: c.name, value, usl: c.usl, lsl: c.lsl, target: c.target, sigma: c.sigma, pass, ... });
  }
}
```

### 2.6 Vision inspection generator

```ts
// 10% NOK across 500 inspections, weighted 15% class A, 35% B, 50% C
for (const lot of lots) {
  const n = 2;
  for (let i = 0; i < n; i++) {
    const isNok = rng.next() < 0.10;
    const cls = !isNok ? null : weighted(rng, [['A',0.15],['B',0.35],['C',0.50]]);
    const detections = isNok
      ? [{ bbox:[rInt(rng,50,400), rInt(rng,50,400), rInt(rng,30,120), rInt(rng,30,120)],
           label: labelForClass(cls, lot.product.family),
           class: cls,
           confidence: 0.6 + rng.next() * 0.35 }]
      : [];
    visions.push({ productId: lot.productId, lotId: lot.id,
      imagePath: `/mock-vision/${lot.product.productionLine.toLowerCase()}/${lot.lotNumber}-${i}.jpg`,
      imageSha256: sha256(`${lot.lotNumber}-${i}`),
      station: pick(rng, ['EOL-Cam-1','EOL-Cam-2','Packaging-Vision-1']),
      overallDefectClass: cls,
      confidence: isNok ? detections[0].confidence : 0.95,
      detections: JSON.stringify(detections),
      reviewedById: isNok ? pick(rng, auditors).id : null,
      reviewedAt: isNok ? addDays(lot.producedAt, 1) : null,
      humanAgrees: isNok ? rng.next() > 0.15 : null,
    });
  }
}
```

Defect labels: `scratch`, `dent`, `missing_label`, `misaligned_seal`, `coating_void`, `wrong_barcode`, `contamination`, `crack`, `burr`, `color_deviation`.

### 2.7 Deterministic embedding generator

16-dim vector per chunk: `embeddingFromText(text)` hashes the text with SHA-256, splits into 16 × 2-byte unsigned integers, divides by 0xFFFF, L2-normalises. Query embedding uses the same function. Cosine similarity is used for retrieval. Documented as stub; no external model.

### 2.8 Seed file layout

```
prisma/seed.ts
prisma/seed/
  rng.ts                  // mulberry32
  anchors.ts              // NOW, addDays, addHours
  catalog/
    customers.ts
    users.ts
    suppliers.ts
    products.ts
    csrs.ts
    checklist-templates.ts
    checklist-questions-de.ts
    checklist-questions-en.ts
    documents-manifest.ts // titles, types, versions
  generators/
    lots.ts
    test-results.ts
    vision.ts
    audits.ts             // program → plan → run → findings → NC → CAPA
    documents.ts          // + chunks + deterministic embeddings
    traceability.ts
    ai-suggestions.ts
    csr-gaps.ts
    activity-log.ts
```

---

## 3. API Routes & Server Actions

### Convention

- **Queries** (reads): Next.js Route Handlers under `src/app/api/**` so they are cache-friendly and usable from server components + client fetch.
- **Mutations**: Server Actions colocated at `src/app/actions/*.ts`. Each action:
  1. Validates input with a Zod schema (`src/lib/validators/*.ts`).
  2. Checks auth/role via `requireRole(...)` helper (stub — returns first ADMIN for demo).
  3. Mutates via Prisma in a transaction.
  4. Writes `ActivityLog`.
  5. Calls `revalidatePath(...)` or `revalidateTag(...)` as needed.
- All server actions return `{ ok: true, data } | { ok: false, error: { code, message, fieldErrors? } }`.

### 3.1 Route inventory

| Method | Path | Purpose | Input (Zod) | Output |
|---|---|---|---|---|
| GET | `/api/health` | liveness | – | `{ ok: true, now }` |
| GET | `/api/me` | current user + role | – | `User` |
| GET | `/api/customers` | list | – | `Customer[]` |
| GET | `/api/customers/[id]` | detail + CSRs | – | `Customer & { requirements }` |
| GET | `/api/suppliers` | list + filter | `?tier`, `?riskMin` | `Supplier[]` |
| GET | `/api/suppliers/[id]` | detail + certs | – | `Supplier & { certs, products }` |
| GET | `/api/products` | list + filter | `?customerId,family,status` | `Product[]` |
| GET | `/api/products/[id]` | detail + control plan + suppliers + lots recent | – | `ProductDetail` |
| GET | `/api/audits/programs` | list | `?year,customerId` | `AuditProgram[]` |
| GET | `/api/audits/programs/[id]` | detail + plans + gaps | – | `AuditProgramDetail` |
| GET | `/api/audits/plans` | list | `?programId,status` | `AuditPlan[]` |
| GET | `/api/audits/plans/[id]` | detail + runs | – | `AuditPlanDetail` |
| GET | `/api/audits/runs` | list | `?status,productId` | `AuditRun[]` |
| GET | `/api/audits/runs/[id]` | run with checklist, findings, evidence, package | – | `AuditRunDetail` |
| GET | `/api/audits/runs/[id]/checklist` | checklist items only | – | `ChecklistItem[]` |
| GET | `/api/audits/runs/[id]/findings` | findings + NCs | – | `Finding[]` |
| GET | `/api/findings/[id]` | detail + NC + CAPA + AI suggestions | – | `FindingDetail` |
| GET | `/api/ncs` | list | `?status,classification` | `Nonconformity[]` |
| GET | `/api/ncs/[id]` | detail + CAPA steps | – | `NcDetail` |
| GET | `/api/capa/[id]` | CAPA + 8D steps | – | `CapaAction & { steps }` |
| GET | `/api/documents` | list | `?type,reference` | `Document[]` |
| GET | `/api/documents/[id]` | with chunks | – | `DocumentDetail` |
| GET | `/api/lots` | list | `?productId,status,from,to` | `Lot[]` |
| GET | `/api/lots/[id]` | with test results + visions + trace | – | `LotDetail` |
| GET | `/api/lots/[id]/spc` | SPC summary (per characteristic: cp, cpk, pass-rate, last n values) | – | `SpcSummary` |
| GET | `/api/vision` | list with filters | `?productId,overallDefectClass,from,to` | `VisionInspection[]` |
| GET | `/api/vision/[id]` | detail + detections | – | `VisionDetail` |
| GET | `/api/traceability/graph` | subgraph | `?nodeKind,refId,depth` | `{ nodes, edges }` |
| GET | `/api/csr/gaps` | list | `?programId,status` | `CsrGap[]` |
| GET | `/api/packages/[id]` | audit package manifest | – | `AuditPackage` |
| GET | `/api/packages/[id]/download` | zip stream (mock) | – | `application/zip` |
| GET | `/api/ai/suggestions` | list | `?subjectType,subjectId` | `AiSuggestion[]` |
| GET | `/api/activity` | audit trail | `?entityType,entityId,limit` | `ActivityLog[]` |
| GET | `/api/search` | global search (docs + findings + products) | `?q` | `SearchResults` |

### 3.2 Server actions

All actions live in `src/app/actions/*.ts`. Grouped:

**Audits:**

- `createAuditProgram(input)` → `AuditProgram`
- `approveAuditProgram(id)` → status DRAFT→APPROVED
- `createAuditPlan(input)` → `AuditPlan` (generates instance checklist from VDA 6.5 template)
- `scheduleAuditRun(planId, input)` → `AuditRun`
- `startAuditRun(runId)` → status SCHEDULED→IN_PROGRESS
- `completeAuditRun(runId, summary, overallResult)` → status IN_PROGRESS→REPORTED
- `respondChecklistItem(itemId, { response, note, evidenceIds })`
- `reorderChecklistItems(runId, orderedIds[])`

**Findings / NC / CAPA:**

- `createFinding(input)` → `Finding`
- `classifyFinding(findingId, { classification, aiSuggestionId? })` (human-in-the-loop; records `aiSuggested` + `aiConfidence` if from AI)
- `closeFinding(findingId, { resolutionNote })`
- `promoteFindingToNc(findingId, input)` → `Nonconformity` (auto-creates 8D CAPA skeleton with D1..D8 rows)
- `escalateNc(ncId, { note })` → sets escalated, logs activity; **never automatic**
- `updateCapaStep(stepId, input)` → updates status, evidence
- `completeCapa(capaId)` → CapaAction CLOSED + verify

**Documents / RAG:**

- `ingestDocument(input)` (demo: inserts a row and generates chunks from provided text)
- `runDocRag({ query, scope? })` → returns `AiSuggestion(DOC_ANSWER)` with citations
- `linkControlPlan(productId, documentId)`

**AI assistance:**

- `runAnomalyDetection(lotId)` → `AiSuggestion(ANOMALY)[]`
- `runRootCauseAssist(findingId)` → `AiSuggestion(ROOT_CAUSE)`
- `suggestDefectClass(findingId)` → `AiSuggestion(DEFECT_CLASS)`
- `suggestCapaDraft(ncId)` → `AiSuggestion(CAPA_DRAFT)` (renders 8D skeleton draft)
- `gapAnalyzeCsr(programId)` → writes `CsrGap` rows + returns `AiSuggestion(CSR_GAP)`
- `reviewAiSuggestion(id, { accepted, note })` → sets `reviewedAt`, `reviewer`, `accepted`

**Vision:**

- `detectDefects(imageId)` → mutates `VisionInspection.detections`, returns `AiSuggestion` linked to the inspection
- `reviewVision(id, { humanAgrees, overrideClass? })`

**Packages:**

- `generateEvidencePack(runId)` → builds manifest, computes hash, writes `AuditPackage(worm=false, signed=false)`
- `signAuditPackage(packageId)` → signs (HMAC), sets `worm=true`, flips all referenced `Evidence.worm=true`

**Supplier / Risk:**

- `recomputeSupplierRisk(supplierId?)` → calls `calculateSupplierRisk()` helper
- `addSupplierCertificate(supplierId, documentInput)`

**Admin:**

- `impersonateUser(userId)` (demo)
- `resetDemoData()` (invokes seed)

### 3.3 Zod validator examples (`src/lib/validators/`)

```ts
// src/lib/validators/audit.ts
import { z } from 'zod';
import { RunResult, DefectClass, Severity, VdaCategory } from '@/lib/enums';

export const createAuditProgramInput = z.object({
  name: z.string().min(3).max(200),
  year: z.number().int().min(2024).max(2032),
  customerId: z.string().cuid().optional(),
  csrId: z.string().cuid().optional(),
  clauseRefs: z.array(z.string()).min(1),
  riskBasis: z.record(z.any()),
});

export const createFindingInput = z.object({
  runId: z.string().cuid(),
  checklistItemId: z.string().cuid().optional(),
  title: z.string().min(3).max(200),
  description: z.string().min(1),
  classification: z.enum(DefectClass),
  severity: z.enum(Severity),
  clauseRef: z.string().min(1),
  evidenceIds: z.array(z.string().cuid()).default([]),
});

export const completeRunInput = z.object({
  summary: z.string().min(10),
  overallResult: z.enum(RunResult),
});
```

---

## 4. AI Stub Contracts — `src/lib/ai/*.ts`

All stubs are **pure functions of DB state + fixed PRNG seeded off input id**. They never call external services. Each returns structured data + persists an `AiSuggestion` when called from a mutation-capable entry point.

### 4.1 `src/lib/ai/types.ts`

```ts
export interface Citation {
  documentId: string;
  chunkId: string;
  quote: string;   // exact substring from chunk.text
  pageFrom?: number;
  pageTo?: number;
}

export interface DocRagResult {
  answer: string;
  citations: Citation[];
  confidence: number;
  noAnswer: boolean; // strict citation guard: true if no chunk crosses min similarity
}

export interface DefectDetection {
  bbox: [number, number, number, number]; // x, y, w, h
  label: string;
  class: 'A' | 'B' | 'C';
  confidence: number;
}
export interface DetectDefectsResult {
  defects: DefectDetection[];
  confidence: number;           // overall
  overallClass: 'A' | 'B' | 'C' | null; // null == OK
}

export interface Anomaly {
  characteristic: string;
  index: number;      // position in lot’s time-series
  value: number;
  zScore: number;
  reason: 'NEAR_LIMIT' | 'EXCURSION' | 'DRIFT' | 'RULE_VIOLATION';
  ruleRef?: string;   // e.g. "Western Electric Rule 2"
}
export interface DetectAnomaliesResult {
  anomalies: Anomaly[];
  score: number;      // 0..1, lot-level severity
  method: 'ISOLATION_FOREST_STUB' | 'WESTERN_ELECTRIC_RULES';
}

export interface RootCauseHypothesis {
  title: string;          // e.g. "Seal misalignment at Station 3"
  category: '4M' | 'PROCESS' | 'MATERIAL' | 'METHOD' | 'MACHINE' | 'ENVIRONMENT' | 'MEASUREMENT';
  rank: number;           // 1 = most likely
  score: number;          // 0..1
  supportingEvidence: Citation[];
  counterEvidence: Citation[];
  recommendedNextStep: string;
}
export interface SuggestRootCauseResult {
  findingId: string;
  hypotheses: RootCauseHypothesis[];
  template: 'FISHBONE' | '5_WHY';
  confidence: number;
}

export interface CsrGapFinding {
  csrId: string;
  requirement: string;
  missingEvidenceKind: 'CONTROL_PLAN_LINK' | 'AUDIT_FREQUENCY' | 'TRACEABILITY' | 'SIGNATURE';
  severity: 'CRITICAL' | 'MAJOR' | 'MINOR';
  suggestedAction: string;
  referenceDocumentId?: string;
}
export interface GapAnalyzeCsrResult {
  programId: string;
  gaps: CsrGapFinding[];
  coverageRate: number; // 0..1
}
```

### 4.2 Function signatures

```ts
// src/lib/ai/docRag.ts
export async function docRag(query: string, opts?: {
  scope?: { documentIds?: string[]; types?: DocumentType[] };
  topK?: number;
}): Promise<DocRagResult>;

// src/lib/ai/vision.ts
export async function detectDefects(imageId: string): Promise<DetectDefectsResult>;

// src/lib/ai/anomaly.ts
export async function detectAnomalies(lotId: string): Promise<DetectAnomaliesResult>;

// src/lib/ai/rca.ts
export async function suggestRootCause(findingId: string): Promise<SuggestRootCauseResult>;

// src/lib/ai/defect-class.ts
export async function suggestDefectClass(findingId: string): Promise<{
  classification: 'A'|'B'|'C';
  confidence: number;
  rationale: string;
  clauseRef: string;
}>;

// src/lib/ai/capa-draft.ts
export async function suggestCapaDraft(ncId: string): Promise<{
  steps: Array<{ step: EightDStep; title: string; description: string }>;
  confidence: number;
}>;

// src/lib/ai/csr-gap.ts
export async function gapAnalyzeCSR(programId: string): Promise<GapAnalyzeCsrResult>;
```

### 4.3 Determinism strategy

Each stub starts with `const rng = mulberry32(hashToInt(inputId))`. `docRag` retrieves by cosine similarity against existing `DocumentChunk.embedding`, always returning the top-k with similarity ≥ 0.35 or setting `noAnswer = true`. `detectDefects` reads `VisionInspection.detections` if present (seeded); otherwise generates a deterministic detection list seeded by `imageSha256`. `detectAnomalies` reads `TestResult` rows for the lot and applies Western Electric rules (1 point outside 3σ, 2 of 3 outside 2σ, 4 of 5 outside 1σ, 8 in a row on one side of centerline). `suggestRootCause` ranks hypotheses by similarity to prior NCs (graph-neighbor vote) and cites the most-similar finding + controlling document. `gapAnalyzeCSR` cross-checks each CSR's `auditFrequencyMonths` and `controlPlanRequired` against related `Product.controlPlanDocId` and latest `AuditRun` dates.

---

## 5. Business-Logic Helpers — `src/lib/business/`

```ts
// src/lib/business/risk.ts
export function calculateSupplierRisk(s: {
  tier: number;
  tisaxStatus: string;
  iatfCertified: boolean;
  iso9001: boolean;
  ncLast12mCount: number;
  onTimeDeliveryRate: number; // 0..1
  lotRejectRate: number;      // 0..1
}): number {
  let score = 0;
  score += s.tier === 1 ? 5 : s.tier === 2 ? 15 : 25;
  score += s.tisaxStatus === 'ACTIVE' ? 0 : s.tisaxStatus === 'EXPIRING' ? 8 : s.tisaxStatus === 'EXPIRED' ? 20 : 15;
  score += s.iatfCertified ? 0 : 15;
  score += s.iso9001 ? 0 : 8;
  score += Math.min(20, s.ncLast12mCount * 2);
  score += Math.round((1 - s.onTimeDeliveryRate) * 20);
  score += Math.round(s.lotRejectRate * 30);
  return Math.max(0, Math.min(100, score));
}
```

- `src/lib/business/checklistTemplate.ts` — `cloneTemplateToRun(runId, planId)` clones 24 items from the 40 TEMPLATE rows by category weights (dimensional 6, functional 5, material 3, packaging 3, labeling 2, documentation 2, safety 2, traceability 1).
- `src/lib/business/csrGap.ts` — `gapAnalyzeCSR` helper that powers the AI stub but is also invokable as a pure rule engine.
- `src/lib/business/spc.ts` — `computeCpCpk({ values, lsl, usl, target })` returns `{ cp, cpk, mean, sigma, passRate, nearLimitCount, excursionCount }`.
- `src/lib/business/package.ts` — `buildManifest(runId)` assembles the JSON manifest; `signPackage(packageId, signerId)` computes `HMAC-SHA256(contentHash, ENV.SIGNING_KEY ?? 'DEMO_SECRET')` and marks WORM.
- `src/lib/business/classification.ts` — `classifyBySeverityRules(input)` deterministic fallback for `suggestDefectClass` (safety-relevant + out-of-tolerance → A; functional impact → B; cosmetic → C).
- `src/lib/business/activity.ts` — `logActivity(actor, action, entity, diff)`.
- `src/lib/business/auth.ts` — `requireRole(roles[])` demo stub returning the admin user; future-proofed for NextAuth.
- `src/lib/business/hash.ts` — `sha256(input)`, `canonicalJson(obj)`.

---

## 6. i18n Keys (next-intl) — `src/i18n/messages/{de,en}.json`

Full key set grouped by feature. DE is primary; EN mirrors one-to-one.

```
common.app.name
common.app.tagline
common.actions.save
common.actions.cancel
common.actions.close
common.actions.create
common.actions.delete
common.actions.edit
common.actions.confirm
common.actions.review
common.actions.accept
common.actions.reject
common.actions.export
common.actions.sign
common.status.ok
common.status.nok
common.status.na
common.status.pending
common.status.loading
common.status.empty
common.locale.de
common.locale.en
common.evidence.attach
common.evidence.hash
common.evidence.worm

nav.dashboard
nav.audits
nav.programs
nav.plans
nav.runs
nav.findings
nav.ncs
nav.capa
nav.products
nav.suppliers
nav.customers
nav.documents
nav.traceability
nav.vision
nav.spc
nav.packages
nav.admin

roles.ADMIN
roles.AUDITOR
roles.QUALITY_MGR
roles.SUPPLIER_MGR
roles.VIEWER

enum.productStatus.SERIAL
enum.productStatus.PPAP
enum.productStatus.PRE_SERIAL
enum.productStatus.EOL
enum.productStatus.SUSPENDED
enum.runStatus.SCHEDULED
enum.runStatus.IN_PROGRESS
enum.runStatus.REPORTED
enum.runStatus.SIGNED
enum.runStatus.CANCELLED
enum.defectClass.A
enum.defectClass.B
enum.defectClass.C
enum.severity.CRITICAL
enum.severity.MAJOR
enum.severity.MINOR
enum.vdaCategory.DIMENSIONAL
enum.vdaCategory.FUNCTIONAL
enum.vdaCategory.MATERIAL
enum.vdaCategory.PACKAGING
enum.vdaCategory.LABELING
enum.vdaCategory.DOCUMENTATION
enum.vdaCategory.SAFETY
enum.vdaCategory.TRACEABILITY
enum.eightD.D1..D8
enum.ncStatus.OPEN/.../CLOSED
enum.capaStatus.OPEN/.../CLOSED
enum.tisax.ACTIVE/.../NONE
enum.lotStatus.IN_PROCESS/.../RECALLED
enum.documentType.CONTROL_PLAN/.../STANDARD

audit.program.new.title
audit.program.new.namePlaceholder
audit.program.yearLabel
audit.program.clauseRefsHint
audit.plan.samplePlan.aql
audit.plan.samplePlan.lotSize
audit.run.start
audit.run.complete
audit.run.overallResult
audit.run.summary
audit.checklist.header
audit.checklist.sequence
audit.checklist.category
audit.checklist.clauseRef
audit.checklist.question
audit.checklist.expectedAnswer
audit.checklist.response
audit.checklist.note

finding.new.title
finding.classification.hint
finding.ai.suggestedBadge
finding.ai.confidenceLabel
finding.ai.review
finding.status.open
finding.status.closed

nc.new.title
nc.escalate.confirm
nc.escalation.note
nc.linkedLots

capa.8d.header
capa.step.D1.title (Team Formation)
capa.step.D2.title (Problem Description)
capa.step.D3.title (Containment Actions)
capa.step.D4.title (Root Cause Analysis)
capa.step.D5.title (Permanent Corrective Action)
capa.step.D6.title (Implementation & Verification)
capa.step.D7.title (Prevent Recurrence)
capa.step.D8.title (Team Recognition)
capa.effectiveness.score

document.type.label
document.version.current
document.effectiveFrom
document.effectiveUntil
document.ragSearch.placeholder
document.rag.noAnswer
document.rag.citations

supplier.tisax.label
supplier.risk.score
supplier.risk.recompute
supplier.certificates

product.controlPlan.link
product.controlPlan.missing
product.family
product.productionLine

vision.station
vision.overallClass
vision.confidence
vision.humanReview
vision.humanAgrees

spc.cp
spc.cpk
spc.passRate
spc.nearLimit
spc.excursion
spc.rule.westernElectric

trace.node.LOT/.../FINDING
trace.edge.SUPPLIED_BY/...
trace.depth.label

csr.gap.open
csr.gap.resolved
csr.gap.riskAccepted
csr.coverage.rate

package.generate
package.sign.confirm
package.signed.at
package.worm.locked
package.contentHash
package.download

ai.banner.assistiveOnly    // "KI liefert Vorschläge – Entscheidungen bleiben beim Auditor."
ai.suggestion.accept
ai.suggestion.reject
ai.confidence.high
ai.confidence.medium
ai.confidence.low
ai.rationale
ai.citation.quote

error.notFound
error.validation
error.forbidden
error.conflict
error.internal

toast.created
toast.updated
toast.deleted
toast.signed
toast.escalated
toast.aiReviewed
```

---

## 7. Data Integrity Rules

### Relations & cascades

- Deleting a `Customer` cascades to its `CustomerRequirement` rows. Cascade stops at `Product` (SET NULL via schema redesign if needed, but in demo we use `Restrict` by convention — seed never deletes).
- Deleting an `AuditProgram` cascades to `AuditPlan` → `AuditRun` → `ChecklistItem(INSTANCE)` / `Finding`. Templates are preserved.
- `Finding` delete cascades to `Nonconformity` → `CapaAction` → `CapaStep`.
- `Document` delete cascades to `DocumentChunk`; `CustomerRequirement.documentId` becomes null.
- `Evidence` never cascade-deletes; referenced via JSON-array id lists with runtime integrity checks in helpers.
- `TraceabilityNode` uniqueness `(kind, refId)` prevents duplicate mirror nodes.

### Invariants enforced in server actions

- `AuditRun.status` transitions: `SCHEDULED → IN_PROGRESS → REPORTED → SIGNED`; `CANCELLED` terminal from any non-SIGNED state.
- `Nonconformity.classification` must match its `Finding.classification` at creation; subsequent updates require reason note (ActivityLog).
- `AuditPackage.worm = true` implies immutability: subsequent writes reject with `error.conflict`.
- `CapaAction.status = CLOSED` requires all 8 `CapaStep.status = DONE` and `effectivenessVerifiedAt != null`.
- `CustomerRequirement.effectiveUntil`, when present, must be strictly after `effectiveFrom`.
- `TestResult.pass` is derived at write time: `value >= lsl && value <= usl`.
- `AiSuggestion` cannot change `Finding/NC/CAPA` state directly — only `reviewAiSuggestion(accepted=true)` followed by the concrete human action may.
- `VisionInspection.humanAgrees = false` triggers required reviewer override class via `reviewVision`.

### Indexes

Already embedded in schema (`@@index`). Critical hot paths: run list by status, findings by class, lots by producedAt, test-results by characteristic+lot, traceability edges by relation, ai-suggestions by subject.

### Demo auth stub

- `src/lib/auth.ts` reads `cookies().get('demo_user_id')?.value` then falls back to the admin user. `impersonateUser(id)` sets that cookie. Role checks are enforced in `requireRole(...)`. This is explicitly documented as **demo-only**; the path to NextAuth is noted in comments at each usage.

### Canonical JSON + signing

- `canonicalJson(obj)` sorts keys lexicographically recursively before `JSON.stringify`. This is what feeds `sha256` for `Document.storageHash`, `Evidence.sha256`, `AuditPackage.contentHash`.
- `AuditPackage.signature = hmacSha256(contentHash, ENV.SIGNING_KEY || 'DEMO_SECRET')`.

---

## 8. File Layout Summary

```
prisma/
  schema.prisma
  seed.ts
  seed/                       (catalog + generators per §2.8)
src/
  app/
    api/                       (route handlers from §3.1)
    actions/                   (server actions from §3.2)
  i18n/
    request.ts                 (existing)
    messages/de.json
    messages/en.json
  lib/
    enums.ts
    prisma.ts                  (singleton client)
    auth.ts                    (demo stub)
    rng.ts                     (mulberry32 + gauss)
    hash.ts                    (sha256, hmacSha256, canonicalJson)
    validators/                (Zod schemas per resource)
      audit.ts
      product.ts
      supplier.ts
      finding.ts
      nc.ts
      capa.ts
      document.ts
      lot.ts
      vision.ts
      package.ts
      ai.ts
    business/                  (per §5)
      risk.ts
      checklistTemplate.ts
      csrGap.ts
      spc.ts
      package.ts
      classification.ts
      activity.ts
    ai/                        (per §4)
      types.ts
      docRag.ts
      vision.ts
      anomaly.ts
      rca.ts
      defect-class.ts
      capa-draft.ts
      csr-gap.ts
      embedding.ts             (deterministic 16-dim)
      retrieval.ts             (cosine, top-k)
```

## 9. Execution Order for Specialist Agents

1. Write `prisma/schema.prisma` (§1), add `src/lib/enums.ts` (§1.1), then `npm run db:push` + `db:generate`.
2. Implement `src/lib/prisma.ts`, `src/lib/rng.ts`, `src/lib/hash.ts`, `src/lib/auth.ts` stubs.
3. Implement `src/lib/business/*` helpers (pure functions, trivially unit-testable).
4. Implement `src/lib/ai/*` stubs using those helpers.
5. Build `prisma/seed.ts` orchestrating generators in the order of §2.8 (catalog first, then runs, then AI suggestions referencing created rows, then traceability + activity).
6. Run `npm run db:seed` to verify determinism.
7. Implement Zod validators in `src/lib/validators/*`.
8. Implement route handlers (§3.1).
9. Implement server actions (§3.2) wrapping validators + helpers + AI stubs + `logActivity`.
10. Populate `src/i18n/messages/de.json` and `en.json` with every key in §6.
11. Smoke-test end-to-end via `/api/audits/runs/[id]` returning a complete run with findings, AI suggestions, package.

---

### Critical Files for Implementation

- `/Users/emidiodellapietra/tool for massimo plavsic/prisma/schema.prisma`
- `/Users/emidiodellapietra/tool for massimo plavsic/prisma/seed.ts`
- `/Users/emidiodellapietra/tool for massimo plavsic/src/lib/enums.ts`
- `/Users/emidiodellapietra/tool for massimo plavsic/src/lib/ai/docRag.ts`
- `/Users/emidiodellapietra/tool for massimo plavsic/src/lib/business/package.ts`