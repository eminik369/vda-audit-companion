/**
 * prisma/seed.ts — Deterministic seed for the AI Quality & Audit Companion.
 *
 * Run: `npx prisma db seed`  (or: `npm run db:seed`)
 *
 * Philosophy
 * ----------
 * 1. Deterministic: a mulberry32 PRNG (seeded with the constant below) drives every
 *    pseudo-random choice so two successive seed runs produce byte-identical rows.
 * 2. Realistic: VDA 6.5 / IATF 16949 clauses, real OEM names, Italian/German plants,
 *    Italian supplier names, proper 8D CAPA chains, realistic control-plan and
 *    PFMEA document titles.
 * 3. Idempotent: the first step deletes existing data in reverse dependency order
 *    so a re-seed always produces the same final state.
 * 4. Fast: prefer `createMany({ data })` where the schema allows it — SQLite in
 *    Prisma 5.22 does not support `skipDuplicates`, so we rely on unique-by-
 *    construction inputs rather than DB-side de-duplication.
 *
 * Structure: one `seedXxx()` function per entity group; `main()` runs them in the
 * required dependency order and prints a row-count summary at the end.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({ log: ['warn', 'error'] });

// ============================================================================
// PRNG — deterministic, seed-string hashed to 32 bits, then mulberry32.
// ============================================================================

const SEED_STRING = 'vda-65-companion';

function hashSeed(s: string): number {
  let h = 2166136261 >>> 0; // FNV-1a
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed: string): () => number {
  let a = hashSeed(seed);
  return function mulberry32() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = makeRng(SEED_STRING);

function rand(): number {
  return rng();
}
function randInt(lo: number, hi: number): number {
  return Math.floor(rand() * (hi - lo + 1)) + lo;
}
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(rand() * arr.length)]!;
}
function pickN<T>(arr: readonly T[], n: number): T[] {
  const pool = [...arr];
  const out: T[] = [];
  const take = Math.min(n, pool.length);
  for (let i = 0; i < take; i++) {
    const idx = Math.floor(rand() * pool.length);
    out.push(pool.splice(idx, 1)[0]!);
  }
  return out;
}
// Box–Muller normal distribution, deterministic via our rng.
function randNormal(mu: number, sigma: number): number {
  const u1 = Math.max(rand(), 1e-9);
  const u2 = rand();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mu + sigma * z;
}
function shortHash(input: string, len = 16): string {
  // Simple deterministic hex-ish fingerprint. Not cryptographic — it is purely a
  // reproducible stand-in for a sha256 so demo "WORM" rows look realistic.
  let h1 = 0x811c9dc5 >>> 0;
  let h2 = 0xdeadbeef >>> 0;
  for (let i = 0; i < input.length; i++) {
    h1 = Math.imul(h1 ^ input.charCodeAt(i), 16777619);
    h2 = Math.imul(h2 ^ input.charCodeAt(i), 2654435761);
  }
  const hex = (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0'))
    .repeat(4)
    .slice(0, len);
  return hex;
}

function daysAgo(days: number): Date {
  const d = new Date('2026-04-17T09:00:00Z');
  d.setUTCDate(d.getUTCDate() - days);
  return d;
}
function daysFromNow(days: number): Date {
  const d = new Date('2026-04-17T09:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

// ============================================================================
// Clean slate — delete in reverse dependency order.
// ============================================================================

async function wipe(): Promise<void> {
  // Deepest leaves first; parents last.
  await prisma.activityLog.deleteMany();
  await prisma.aiSuggestion.deleteMany();
  await prisma.csrGap.deleteMany();
  await prisma.auditPackage.deleteMany();
  await prisma.visionDefect.deleteMany();
  await prisma.visionInspection.deleteMany();
  await prisma.traceabilityEdge.deleteMany();
  await prisma.traceabilityNode.deleteMany();
  await prisma.testResult.deleteMany();
  await prisma.lot.deleteMany();
  await prisma.evidence.deleteMany();
  await prisma.documentChunk.deleteMany();
  // Break the Product.controlPlanDocId FK before dropping documents
  await prisma.product.updateMany({ data: { controlPlanDocId: null } });
  await prisma.customerRequirement.updateMany({ data: { documentId: null } });
  await prisma.document.deleteMany();
  await prisma.capaStep.deleteMany();
  await prisma.capaAction.deleteMany();
  await prisma.nonconformity.deleteMany();
  await prisma.finding.deleteMany();
  await prisma.checklistItem.deleteMany();
  await prisma.checklistTemplate.deleteMany();
  await prisma.auditRun.deleteMany();
  await prisma.auditPlan.deleteMany();
  await prisma.auditProgram.deleteMany();
  await prisma.productSupplier.deleteMany();
  await prisma.product.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.customerRequirement.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.site.deleteMany();
  await prisma.plant.deleteMany();
}

// ============================================================================
// Static demo data tables
// ============================================================================

const PRODUCT_FAMILIES = [
  'BRAKE_CALIPER',
  'DRIVE_SHAFT',
  'HARNESS',
  'EV_BATTERY_MODULE',
  'ECU',
  'AIRBAG_MODULE',
  'HEADLAMP',
  'SENSOR_ULTRASONIC',
  'SEAT_FRAME',
  'TRIM_PANEL',
  'ACTUATOR',
  'CONNECTOR_HV',
] as const;

const CLAUSE_REFS = [
  'IATF 16949 §8.3.3.1',
  'IATF 16949 §8.5.2.1',
  'IATF 16949 §9.2.2.4',
  'IATF 16949 §10.2.3',
  'VDA 6.5 §4.2',
  'VDA 6.5 §5.1',
  'VDA 6.5 §5.2',
  'VDA 6.5 §5.3',
  'VDA 6.5 §6.1',
  'VDA 6.5 §7.1',
  'ISO 19011 §6.4',
] as const;

const DEFECT_LABELS = [
  'SCRATCH',
  'DENT',
  'MISSING_WELD',
  'WRONG_LABEL',
  'OIL_STAIN',
  'CRACK',
  'BURR',
  'MISALIGNMENT',
] as const;

// Deterministic ID counter helpers (so lot numbers, NC codes etc. are stable).
let ncCounter = 0;
let findingCounter = 0;
let lotCounter = 0;

function nextNcCode(): string {
  ncCounter += 1;
  return `NC-2026-${String(ncCounter).padStart(5, '0')}`;
}
function nextFindingCode(): string {
  findingCounter += 1;
  return `F-2026-${String(findingCounter).padStart(4, '0')}`;
}
function nextLotCode(plant: string): string {
  lotCounter += 1;
  return `LOT-${plant}-2026-${String(lotCounter).padStart(5, '0')}`;
}

// Handy fake 16-dim embedding: deterministic fingerprint of the chunk text.
function fakeEmbedding(text: string): string {
  const h = hashSeed(text);
  const vec: number[] = [];
  let x = h;
  for (let i = 0; i < 16; i++) {
    x = (Math.imul(x, 48271) + 1) >>> 0;
    vec.push(Number((((x % 10000) / 10000) * 2 - 1).toFixed(4)));
  }
  return JSON.stringify(vec);
}

// ============================================================================
// 1. Plants + Sites
// ============================================================================

interface SeedPlant {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
}

async function seedPlantsAndSites(): Promise<{ plants: SeedPlant[] }> {
  const plantRows: SeedPlant[] = [];
  await prisma.plant.create({
    data: {
      code: 'TOR-01',
      name: 'Torino Manufacturing — Plant 1',
      city: 'Torino',
      country: 'IT',
    },
  });
  await prisma.plant.create({
    data: {
      code: 'TOR-02',
      name: 'Torino Manufacturing — Plant 2',
      city: 'Torino',
      country: 'IT',
    },
  });
  await prisma.plant.create({
    data: {
      code: 'WOB-01',
      name: 'Wolfsburg Cooperation Plant',
      city: 'Wolfsburg',
      country: 'DE',
    },
  });

  const allPlants = await prisma.plant.findMany();
  plantRows.push(...allPlants.map((p) => ({
    id: p.id,
    code: p.code,
    name: p.name,
    city: p.city,
    country: p.country,
  })));

  const tor1 = plantRows.find((p) => p.code === 'TOR-01')!;
  const tor2 = plantRows.find((p) => p.code === 'TOR-02')!;
  const wob = plantRows.find((p) => p.code === 'WOB-01')!;

  await prisma.site.createMany({
    data: [
      { plantId: tor1.id, code: 'TOR-01-L1', name: 'Line 1 — Brake Assemblies', kind: 'PRODUCTION_LINE' },
      { plantId: tor1.id, code: 'TOR-01-L2', name: 'Line 2 — Drive Shafts', kind: 'PRODUCTION_LINE' },
      { plantId: tor1.id, code: 'TOR-01-LAB', name: 'Torino Metrology Laboratory', kind: 'LAB' },
      { plantId: tor2.id, code: 'TOR-02-L3', name: 'Line 3 — HV Wiring Harnesses', kind: 'PRODUCTION_LINE' },
      { plantId: tor2.id, code: 'TOR-02-WH', name: 'Torino 2 Warehouse', kind: 'WAREHOUSE' },
      { plantId: wob.id, code: 'WOB-01-L1', name: 'Line 1 — EV Battery Pack', kind: 'PRODUCTION_LINE' },
      { plantId: wob.id, code: 'WOB-01-OFF', name: 'Quality Office Wolfsburg', kind: 'OFFICE' },
    ],
  });

  return { plants: plantRows };
}

// ============================================================================
// 2. Users
// ============================================================================

interface SeedUser {
  id: string;
  email: string;
  role: string;
  name: string;
}

const USER_DEFS: Array<{
  email: string;
  name: string;
  role: string;
  locale: string;
  department: string;
  plantCode: string;
  certifications: string[];
}> = [
  { email: 'mario.rossi@plant.example', name: 'Mario Rossi', role: 'ADMIN', locale: 'it', department: 'Quality Management', plantCode: 'TOR-01', certifications: ['IATF Lead Auditor VDA-QMC #IT-2020-1174', 'VDA 6.3 Auditor', 'ISO 19011:2018', 'IRCA Lead Auditor ISO 9001'] },
  { email: 'giulia.romano@company.it', name: 'Giulia Romano', role: 'QUALITY_MGR', locale: 'it', department: 'Quality Assurance', plantCode: 'TOR-01', certifications: ['VDA 6.5 Auditor', 'Six Sigma Black Belt'] },
  { email: 'markus.hoffmann@company.de', name: 'Markus Hoffmann', role: 'QUALITY_MGR', locale: 'en', department: 'Quality Assurance', plantCode: 'WOB-01', certifications: ['VDA 6.5 Auditor', 'IATF Internal Auditor'] },
  { email: 'chiara.bianchi@company.it', name: 'Chiara Bianchi', role: 'QUALITY_MGR', locale: 'it', department: 'Customer Quality', plantCode: 'TOR-02', certifications: ['IATF Lead Auditor'] },
  { email: 'andrea.ferrari@company.it', name: 'Andrea Ferrari', role: 'AUDITOR', locale: 'it', department: 'Quality Audit', plantCode: 'TOR-01', certifications: ['VDA 6.5 Auditor'] },
  { email: 'silvia.conti@company.it', name: 'Silvia Conti', role: 'AUDITOR', locale: 'it', department: 'Quality Audit', plantCode: 'TOR-02', certifications: ['VDA 6.5 Auditor', 'IATF Internal Auditor'] },
  { email: 'luca.moretti@company.it', name: 'Luca Moretti', role: 'AUDITOR', locale: 'it', department: 'Quality Audit', plantCode: 'TOR-01', certifications: ['VDA 6.3 Auditor'] },
  { email: 'stefan.weber@company.de', name: 'Stefan Weber', role: 'AUDITOR', locale: 'en', department: 'Supplier Audit', plantCode: 'WOB-01', certifications: ['VDA 6.5 Auditor', 'VDA 6.3 Auditor'] },
  { email: 'petra.schneider@company.de', name: 'Petra Schneider', role: 'AUDITOR', locale: 'en', department: 'Quality Audit', plantCode: 'WOB-01', certifications: ['IATF Lead Auditor'] },
  { email: 'marco.rizzo@company.it', name: 'Marco Rizzo', role: 'SUPPLIER_MGR', locale: 'it', department: 'Supplier Quality', plantCode: 'TOR-01', certifications: ['APQP/PPAP'] },
  { email: 'elena.villa@company.it', name: 'Elena Villa', role: 'SUPPLIER_MGR', locale: 'it', department: 'Supplier Quality', plantCode: 'TOR-02', certifications: ['VDA 2 PPF'] },
  { email: 'paolo.greco@company.it', name: 'Paolo Greco', role: 'VIEWER', locale: 'it', department: 'Production', plantCode: 'TOR-01', certifications: [] },
];

async function seedUsers(): Promise<SeedUser[]> {
  await prisma.user.createMany({
    data: USER_DEFS.map((u) => ({
      email: u.email,
      name: u.name,
      role: u.role,
      locale: u.locale,
      department: u.department,
      plantCode: u.plantCode,
      certifications: JSON.stringify(u.certifications),
    })),
  });
  const users = await prisma.user.findMany();
  return users.map((u) => ({ id: u.id, email: u.email, role: u.role, name: u.name }));
}

// ============================================================================
// 3. Customers (OEMs) + CSRs
// ============================================================================

interface SeedCustomer {
  id: string;
  code: string;
  name: string;
}

const CUSTOMER_DEFS = [
  { code: 'VW', name: 'Volkswagen AG', city: 'Wolfsburg', country: 'DE', contractOwner: 'Markus Hoffmann' },
  { code: 'BMW', name: 'BMW AG', city: 'Munich', country: 'DE', contractOwner: 'Petra Schneider' },
  { code: 'MB', name: 'Mercedes-Benz Group AG', city: 'Stuttgart', country: 'DE', contractOwner: 'Stefan Weber' },
  { code: 'AUDI', name: 'Audi AG', city: 'Ingolstadt', country: 'DE', contractOwner: 'Markus Hoffmann' },
  { code: 'POR', name: 'Porsche AG', city: 'Zuffenhausen', country: 'DE', contractOwner: 'Petra Schneider' },
  { code: 'STEL', name: 'Stellantis N.V.', city: 'Amsterdam', country: 'NL', contractOwner: 'Giulia Romano' },
];

async function seedCustomers(): Promise<SeedCustomer[]> {
  await prisma.customer.createMany({
    data: CUSTOMER_DEFS.map((c) => ({
      name: c.name,
      code: c.code,
      headquartersCity: c.city,
      country: c.country,
      contractOwner: c.contractOwner,
    })),
  });
  const customers = await prisma.customer.findMany();
  return customers.map((c) => ({ id: c.id, code: c.code, name: c.name }));
}

interface SeedCsr {
  id: string;
  csrId: string;
  customerId: string;
  customerCode: string;
  title: string;
}

async function seedCsrs(customers: SeedCustomer[]): Promise<SeedCsr[]> {
  const byCode = Object.fromEntries(customers.map((c) => [c.code, c] as const));
  const defs: Array<{ customerCode: string; csrId: string; title: string; description: string; clauseRefs: string[]; freq: number; ctrlPlan: boolean; escalation: string[] }> = [
    // References to real, publicly-listed OEM CSR/supplier documents.
    // Source: IATF Global Oversight CSR index + publicly mirrored appendices.
    { customerCode: 'VW', csrId: 'VW-CSR-2022-03', title: 'Volkswagen Group CSR for IATF 16949 (March 2022)', description: 'Customer-Specific Requirements of Volkswagen Group for use with IATF 16949. Published by IATF Oversight 2022-03-01, supersedes January 2018 revision. Applies to VW, Audi, Porsche, Škoda, Seat, Bentley, Lamborghini, Bugatti, MAN TB, Scania VTB.', clauseRefs: ['IATF 9.2.2.4', 'IATF 4.3.2', 'VW CSR §3 Product audit'], freq: 12, ctrlPlan: true, escalation: ['A', 'B'] },
    { customerCode: 'VW', csrId: 'VW-FQ-KONKRET-7E-2025', title: 'Formel Q Konkret — 7th Edition 2025', description: 'Quality Management Agreement between Volkswagen Group companies and their suppliers. Master operational CSR; Chapter 11.4 mandates 12-month product audit per serial product + Control Plan anchoring. References: VDA 6.5 (2020), ISO 19011:2018.', clauseRefs: ['FQ Konkret §11.4', 'VDA 6.5 §3.2', 'IATF 9.2.2.4'], freq: 12, ctrlPlan: true, escalation: ['A', 'B'] },
    { customerCode: 'VW', csrId: 'VW-FQ-CAPABILITY-9E', title: 'Formel Q Capability — 9th Edition (Appendix 5.0 Jan 2024)', description: 'Assessment of the quality capability of suppliers. D/TLD classification in Chapter 7. Derived from VDA 6.3 + 6.5 methodology. Minimum overall score ≥ 85% (EG) required for capability status A.', clauseRefs: ['FQ Capability §7', 'VDA 6.3', 'VDA 6.5'], freq: 24, ctrlPlan: true, escalation: ['A', 'B'] },
    { customerCode: 'VW', csrId: 'VW-FQ-NEUTEILE-2024-05', title: 'Formel Q Neuteile Integral (QPN) — Edition May 2024', description: 'Qualification Programme for New Parts — VW equivalent to VDA Band 2 / PPAP Level 3. Triggers: new tooling, location change, material change, process change >15% capacity.', clauseRefs: ['QPN §4', 'VDA 2 (PPF)', 'IATF 8.3.4.4'], freq: 36, ctrlPlan: true, escalation: ['A'] },
    { customerCode: 'BMW', csrId: 'BMW-CSR-2021-04', title: 'BMW Group CSR for IATF 16949 — v4.0 April 2021', description: 'Customer-Specific Requirements of BMW Group for IATF 16949:2016. Requalification cadence aligned with GS 90018-1 (24-month cycle).', clauseRefs: ['BMW CSR §9.2.2.4', 'IATF 8.6.2', 'GS 90018-1'], freq: 6, ctrlPlan: true, escalation: ['A', 'B'] },
    { customerCode: 'BMW', csrId: 'BMW-GS-95003-2022-11', title: 'BMW GS 95003 — Reliability on E/E Components', description: 'Core BMW E/E reliability standard (Rev. 2022-11). HALT/HAST profiles, LV 124 / LV 148 voltage and temperature references, ISO 16750 interlock.', clauseRefs: ['GS 95003 §6', 'ISO 16750', 'LV 124'], freq: 12, ctrlPlan: true, escalation: ['A', 'B'] },
    { customerCode: 'BMW', csrId: 'BMW-GS-90018-1-2021-11', title: 'BMW GS 90018-1 — Requalification of Product and Process', description: 'Rev. 2021-11. 24-month requalification cycle per supplier/location — tighter than VW Formel Q 36-month or MBST baseline.', clauseRefs: ['GS 90018-1 §5', 'IATF 8.6.2'], freq: 24, ctrlPlan: true, escalation: ['A'] },
    { customerCode: 'BMW', csrId: 'BMW-GS-91011-2022-02', title: 'BMW GS 91011 — "L-marking" of features', description: 'Rev. 2022-02. Defines BMW special characteristics: Σ dimensional, Δ safety/legal, L release-critical. Maps to IATF §8.3.3.3 Special characteristics identification.', clauseRefs: ['GS 91011', 'IATF 8.3.3.3'], freq: 12, ctrlPlan: true, escalation: ['A'] },
    { customerCode: 'MB', csrId: 'MB-CSR-2022-02', title: 'Mercedes-Benz AG CSR for IATF 16949 — February 2022', description: 'Customer-Specific Requirements of Mercedes-Benz AG for use with IATF 16949. Includes separate product and labelling audits, TISAX AL2 prerequisite for prototype data.', clauseRefs: ['MB CSR §9.2.2.4', 'MB CSR §8.5.2.1', 'TISAX AL2'], freq: 12, ctrlPlan: true, escalation: ['A', 'B'] },
    { customerCode: 'MB', csrId: 'MB-MBST-2020', title: 'Mercedes-Benz Special Terms (MBST) — Edition 2020', description: 'Specific Requirements for Production Material and Spare Parts. D / TLD characteristic definitions, labelling audit cadence, 8D response expectations.', clauseRefs: ['MBST §D/TLD', 'VDA 6.5'], freq: 12, ctrlPlan: true, escalation: ['A', 'B'] },
    { customerCode: 'MB', csrId: 'MB-MBN-10448-2022-04', title: 'MBN 10448 — Analysis of damaged parts from the field', description: 'Rev. 2022-04. Mandates 14 calendar-day SLA for conclusive field-failure findings after part receipt (§5.5). Replaces previous 2014 edition.', clauseRefs: ['MBN 10448 §5.5', 'IATF 10.2.5'], freq: 6, ctrlPlan: false, escalation: ['A', 'B'] },
    { customerCode: 'AUDI', csrId: 'AUDI-SUPPLIER-MANUAL-2023', title: 'Audi Supplier Manual — Qualitätsanforderungen (Edition 2023)', description: 'Audi-specific quality addendum on top of the VW Group CSR. Audi does not publish a standalone IATF CSR; the VW-Group CSR applies.', clauseRefs: ['VW-CSR-2022-03 §4', 'VDA 6.5'], freq: 12, ctrlPlan: true, escalation: ['A', 'B'] },
    { customerCode: 'AUDI', csrId: 'AUDI-AP-60-2022', title: 'Audi AP-60 — Prototype Vehicle Protection Directive', description: 'Rev. 2022-06. TISAX AL3 + prototype-protection NDA required. Triggers: Erlkönig (camouflaged) vehicle parts handling.', clauseRefs: ['AP-60 §4', 'VDA ISA 6.0 (Prototype Protection)'], freq: 12, ctrlPlan: false, escalation: ['A'] },
    { customerCode: 'POR', csrId: 'POR-LIEFERANTEN-2024', title: 'Porsche Supplier Manual / Lieferantenhandbuch (Edition 2024)', description: 'Adds QuickTest (6-month quick audit on homologation-critical parts) on top of VW Group CSR. Inherits VDA 6.5 framework.', clauseRefs: ['Porsche SM §Q', 'VW-CSR-2022-03', 'VDA 6.5'], freq: 6, ctrlPlan: true, escalation: ['A', 'B'] },
    { customerCode: 'STEL', csrId: 'STLA-CSR-V1-2025-06', title: 'Stellantis CSR for IATF 16949 — v1 June 2025', description: 'Unifies prior FCA + PSA CSRs. Applicable from 2025-07. Scorecard QRG (April 2025) and TISAX AL2 for production data.', clauseRefs: ['STLA CSR §9.2.2.4', 'STLA Scorecard QRG 2025-04', 'TISAX AL2'], freq: 12, ctrlPlan: true, escalation: ['A', 'B'] },
  ];

  const createData = defs.map((d) => ({
    customerId: byCode[d.customerCode]!.id,
    csrId: d.csrId,
    title: d.title,
    description: d.description,
    clauseRefs: JSON.stringify(d.clauseRefs),
    auditFrequencyMonths: d.freq,
    controlPlanRequired: d.ctrlPlan,
    escalationClasses: JSON.stringify(d.escalation),
    effectiveFrom: daysAgo(365 + randInt(0, 180)),
  }));

  await prisma.customerRequirement.createMany({ data: createData });
  const rows = await prisma.customerRequirement.findMany();
  return rows.map((r) => ({
    id: r.id,
    csrId: r.csrId,
    customerId: r.customerId,
    customerCode: customers.find((c) => c.id === r.customerId)!.code,
    title: r.title,
  }));
}

// ============================================================================
// 4. Products + Suppliers + ProductSupplier
// ============================================================================

interface SeedProduct {
  id: string;
  partNumber: string;
  family: string;
  customerId: string;
  customerCode: string;
  plantCode: string;
  status: string;
  safetyRelevant: boolean;
}

interface SeedSupplier {
  id: string;
  name: string;
  code: string;
  tier: number;
  country: string;
  riskScore: number;
}

async function seedProducts(customers: SeedCustomer[]): Promise<SeedProduct[]> {
  const byCode = Object.fromEntries(customers.map((c) => [c.code, c] as const));
  const defs: Array<{ partNumber: string; family: string; description: string; customerCode: string; plantCode: string; productionLine: string; status: string; safety: boolean; regulated: boolean }> = [
    { partNumber: 'VW-1K0-407-151-AA', family: 'DRIVE_SHAFT', description: 'Front RH drive shaft for MQB platform — 612mm length', customerCode: 'VW', plantCode: 'TOR-01', productionLine: 'Line-2 Torino', status: 'SERIAL', safety: true, regulated: false },
    { partNumber: 'VW-8V0-521-055-D', family: 'DRIVE_SHAFT', description: 'Rear LH drive shaft — Golf 8 GTI application', customerCode: 'VW', plantCode: 'TOR-01', productionLine: 'Line-2 Torino', status: 'SERIAL', safety: true, regulated: false },
    { partNumber: 'MB-9A3B-447021-A', family: 'BRAKE_CALIPER', description: 'Front 6-piston brake caliper for MB EQE', customerCode: 'MB', plantCode: 'TOR-01', productionLine: 'Line-1 Torino', status: 'SERIAL', safety: true, regulated: true },
    { partNumber: 'BMW-6851-EN-2-PX', family: 'BRAKE_CALIPER', description: 'Rear brake caliper for BMW iX M60', customerCode: 'BMW', plantCode: 'TOR-01', productionLine: 'Line-1 Torino', status: 'SERIAL', safety: true, regulated: true },
    { partNumber: 'AUDI-8V0-971-712-E', family: 'HARNESS', description: 'Driver-side front door harness Audi A4 B9 MLBevo', customerCode: 'AUDI', plantCode: 'TOR-02', productionLine: 'Line-3 Torino 2', status: 'SERIAL', safety: false, regulated: false },
    { partNumber: 'POR-9J1-935-100-AC', family: 'CONNECTOR_HV', description: 'HV 800V connector Taycan — 6-pole Amphenol Radsok pinout', customerCode: 'POR', plantCode: 'TOR-02', productionLine: 'Line-3 Torino 2', status: 'SERIAL', safety: true, regulated: true },
    { partNumber: 'VW-5WA-937-087-K', family: 'ECU', description: 'BCM Body Control Module — ID.4 MEB platform', customerCode: 'VW', plantCode: 'WOB-01', productionLine: 'Line-1 Wolfsburg', status: 'SERIAL', safety: false, regulated: true },
    { partNumber: 'VW-1EA-915-591-AB', family: 'EV_BATTERY_MODULE', description: 'NMC 12S1P battery module for VW ID.Buzz', customerCode: 'VW', plantCode: 'WOB-01', productionLine: 'Line-1 Wolfsburg', status: 'PPAP', safety: true, regulated: true },
    { partNumber: 'MB-2058201639', family: 'HEADLAMP', description: 'LED Multibeam headlamp C-Class W206', customerCode: 'MB', plantCode: 'TOR-02', productionLine: 'Line-3 Torino 2', status: 'SERIAL', safety: false, regulated: true },
    { partNumber: 'STEL-A1K00-00134', family: 'AIRBAG_MODULE', description: 'Passenger airbag module — Jeep Grand Cherokee WL', customerCode: 'STEL', plantCode: 'TOR-01', productionLine: 'Line-1 Torino', status: 'SERIAL', safety: true, regulated: true },
    { partNumber: 'BMW-66209471010', family: 'SENSOR_ULTRASONIC', description: '48kHz ultrasonic parking sensor — G20 rear bumper', customerCode: 'BMW', plantCode: 'TOR-02', productionLine: 'Line-3 Torino 2', status: 'SERIAL', safety: false, regulated: false },
    { partNumber: 'AUDI-4M0-881-405-BR', family: 'SEAT_FRAME', description: 'S-Line sport seat frame Q7 4M', customerCode: 'AUDI', plantCode: 'TOR-01', productionLine: 'Line-1 Torino', status: 'PRE_SERIAL', safety: true, regulated: false },
  ];

  await prisma.product.createMany({
    data: defs.map((d) => ({
      partNumber: d.partNumber,
      family: d.family,
      description: d.description,
      customerId: byCode[d.customerCode]!.id,
      productionLine: d.productionLine,
      plantCode: d.plantCode,
      status: d.status,
      safetyRelevant: d.safety,
      regulated: d.regulated,
    })),
  });
  const rows = await prisma.product.findMany();
  return rows.map((r) => ({
    id: r.id,
    partNumber: r.partNumber,
    family: r.family,
    customerId: r.customerId,
    customerCode: customers.find((c) => c.id === r.customerId)!.code,
    plantCode: r.plantCode,
    status: r.status,
    safetyRelevant: r.safetyRelevant,
  }));
}

async function seedSuppliers(): Promise<SeedSupplier[]> {
  const defs: Array<{ name: string; code: string; tier: number; country: string; city: string; tisax: string; tisaxLabel?: string; iatf: boolean; risk: number }> = [
    { name: 'Magneti Marelli S.p.A.', code: 'SUP-0001', tier: 1, country: 'IT', city: 'Corbetta', tisax: 'ACTIVE', tisaxLabel: 'AL2', iatf: true, risk: 22 },
    { name: 'Brembo S.p.A.', code: 'SUP-0002', tier: 1, country: 'IT', city: 'Curno', tisax: 'ACTIVE', tisaxLabel: 'AL3', iatf: true, risk: 14 },
    { name: 'Prysmian Industrial Cables', code: 'SUP-0003', tier: 2, country: 'IT', city: 'Milano', tisax: 'EXPIRING', tisaxLabel: 'AL2', iatf: true, risk: 36 },
    { name: 'Denso Manufacturing Italia', code: 'SUP-0004', tier: 1, country: 'IT', city: 'San Salvo', tisax: 'ACTIVE', tisaxLabel: 'AL2', iatf: true, risk: 28 },
    { name: 'LEONI AG', code: 'SUP-0005', tier: 2, country: 'DE', city: 'Nürnberg', tisax: 'ACTIVE', tisaxLabel: 'AL2', iatf: true, risk: 31 },
    { name: 'Continental Teves AG', code: 'SUP-0006', tier: 1, country: 'DE', city: 'Frankfurt', tisax: 'ACTIVE', tisaxLabel: 'AL3', iatf: true, risk: 18 },
    { name: 'ZF Friedrichshafen AG', code: 'SUP-0007', tier: 1, country: 'DE', city: 'Friedrichshafen', tisax: 'ACTIVE', tisaxLabel: 'AL3', iatf: true, risk: 12 },
    { name: 'Faurecia SE', code: 'SUP-0008', tier: 1, country: 'FR', city: 'Nanterre', tisax: 'ACTIVE', tisaxLabel: 'AL2', iatf: true, risk: 25 },
    { name: 'Schaeffler Group', code: 'SUP-0009', tier: 2, country: 'DE', city: 'Herzogenaurach', tisax: 'ACTIVE', tisaxLabel: 'AL2', iatf: true, risk: 20 },
    { name: 'MAHLE GmbH', code: 'SUP-0010', tier: 2, country: 'DE', city: 'Stuttgart', tisax: 'EXPIRED', iatf: true, risk: 55 },
    { name: 'Pirelli Tyre S.p.A.', code: 'SUP-0011', tier: 1, country: 'IT', city: 'Milano', tisax: 'ACTIVE', tisaxLabel: 'AL2', iatf: true, risk: 19 },
    { name: 'Mattei Compressors s.r.l.', code: 'SUP-0012', tier: 3, country: 'IT', city: 'Vimodrone', tisax: 'NONE', iatf: false, risk: 48 },
    { name: 'Bosch Italia S.p.A.', code: 'SUP-0013', tier: 1, country: 'IT', city: 'Milano', tisax: 'ACTIVE', tisaxLabel: 'AL3', iatf: true, risk: 11 },
    { name: 'Dana Italia S.r.l.', code: 'SUP-0014', tier: 2, country: 'IT', city: 'Arco', tisax: 'EXPIRING', tisaxLabel: 'AL2', iatf: true, risk: 42 },
    { name: 'Škoda Auto Parts s.r.o.', code: 'SUP-0015', tier: 3, country: 'CZ', city: 'Mladá Boleslav', tisax: 'NONE', iatf: false, risk: 61 },
  ];

  await prisma.supplier.createMany({
    data: defs.map((d) => ({
      name: d.name,
      code: d.code,
      tier: d.tier,
      country: d.country,
      city: d.city,
      tisaxStatus: d.tisax,
      tisaxLabel: d.tisaxLabel,
      tisaxExpiresAt: d.tisax === 'ACTIVE' ? daysFromNow(randInt(120, 540)) : d.tisax === 'EXPIRING' ? daysFromNow(randInt(14, 70)) : d.tisax === 'EXPIRED' ? daysAgo(randInt(30, 180)) : null,
      iatfCertified: d.iatf,
      iso9001: true,
      riskScore: d.risk,
      riskLastComputedAt: daysAgo(randInt(3, 60)),
    })),
  });
  const rows = await prisma.supplier.findMany();
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    code: r.code,
    tier: r.tier,
    country: r.country,
    riskScore: r.riskScore,
  }));
}

async function seedProductSuppliers(products: SeedProduct[], suppliers: SeedSupplier[]): Promise<number> {
  // Deterministic: 2–3 suppliers per product with a PRIMARY always first.
  const rows: Array<{ productId: string; supplierId: string; sinceDate: Date; role: string }> = [];
  for (const p of products) {
    const count = randInt(2, 3);
    const chosen = pickN(suppliers, count);
    for (let i = 0; i < chosen.length; i++) {
      rows.push({
        productId: p.id,
        supplierId: chosen[i]!.id,
        sinceDate: daysAgo(randInt(180, 1460)),
        role: i === 0 ? 'PRIMARY' : i === 1 ? 'SECONDARY' : 'SUB_COMPONENT',
      });
    }
  }
  await prisma.productSupplier.createMany({ data: rows });
  return rows.length;
}

// ============================================================================
// 5. Checklist Templates + Template Items
// ============================================================================

interface SeedChecklistTemplate {
  id: string;
  name: string;
  items: Array<{ id: string; sequence: number; category: string; clauseRef: string; question: string; severity: string }>;
}

async function seedChecklistTemplates(): Promise<SeedChecklistTemplate[]> {
  const templates: Array<{ name: string; description: string; locale: string; version: string; items: Array<{ category: string; clauseRef: string; question: string; severity: string }> }> = [
    {
      name: 'VDA 6.5 — Dimensional / Functional / Material',
      description: 'Baseline VDA 6.5 template covering dimensional, functional and material checks for product audits.',
      locale: 'en',
      version: '2.1',
      items: [
        { category: 'DIMENSIONAL', clauseRef: 'VDA 6.5 §5.1', question: 'Is the dimensional control plan up to date and applicable to the part under audit?', severity: 'MAJOR' },
        { category: 'DIMENSIONAL', clauseRef: 'VDA 6.5 §5.1', question: 'Are the tolerances of the 5 CCs (Critical Characteristics) verified with calibrated instruments?', severity: 'CRITICAL' },
        { category: 'DIMENSIONAL', clauseRef: 'IATF 8.3.3.1', question: 'Does the measurement report list SN/lot, operator, date, instrument and target?', severity: 'MAJOR' },
        { category: 'FUNCTIONAL', clauseRef: 'VDA 6.5 §5.2', question: 'Do the functional tests cover the customer specification at 100%?', severity: 'CRITICAL' },
        { category: 'FUNCTIONAL', clauseRef: 'VDA 6.5 §5.2', question: 'Does the part pass the minimum burn-in required by IATF clause 8.3?', severity: 'MAJOR' },
        { category: 'FUNCTIONAL', clauseRef: 'VDA 6.5 §5.2', question: 'On a fail, does the test rig correctly identify the failed characteristic?', severity: 'MAJOR' },
        { category: 'MATERIAL', clauseRef: 'VDA 6.5 §5.1', question: 'Is the material from a qualified supplier with EN10204 3.1 certificate?', severity: 'CRITICAL' },
        { category: 'MATERIAL', clauseRef: 'IATF 8.3.3.1', question: 'Does the chemical composition match the approved BoM?', severity: 'MAJOR' },
        { category: 'MATERIAL', clauseRef: 'IATF 8.3.3.1', question: 'Is the lot storage duration within the declared shelf-life?', severity: 'MINOR' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 8.3.3.1', question: 'Is the release signed by an authorised QM (e-signature or wet ink)?', severity: 'MAJOR' },
        { category: 'TRACEABILITY', clauseRef: 'IATF 8.5.2.1', question: 'Is the lot number unique and readable by an Aztec-code scanner?', severity: 'CRITICAL' },
        { category: 'SAFETY', clauseRef: 'VDA 6.5 §6.1', question: 'Is the test operator PPE consistent with the risk identified in the PFMEA?', severity: 'MAJOR' },
      ],
    },
    {
      name: 'VDA 6.5 — Packaging & Labelling',
      description: 'Template for packaging and labelling audits per VW LabelTrax + VDA-KLT.',
      locale: 'en',
      version: '1.4',
      items: [
        { category: 'PACKAGING', clauseRef: 'VDA 6.5 §5.3', question: 'Do primary/secondary packaging match the approved customer packaging sheet?', severity: 'MAJOR' },
        { category: 'PACKAGING', clauseRef: 'VDA 6.5 §5.3', question: 'Are VDA-KLT containers clean (residue <50 mg/m²) before filling?', severity: 'MAJOR' },
        { category: 'LABELING', clauseRef: 'IATF 8.5.2.1', question: 'Is the Odette/GTL label with lot, quantity and customer code legible?', severity: 'CRITICAL' },
        { category: 'LABELING', clauseRef: 'IATF 8.5.2.1', question: 'Is the Aztec code verified by the EOL scanner with read rate >99.5%?', severity: 'CRITICAL' },
        { category: 'LABELING', clauseRef: 'VDA 6.5 §5.3', question: 'Does the label include RoHS / REACH / conflict minerals statements where applicable?', severity: 'MAJOR' },
        { category: 'TRACEABILITY', clauseRef: 'IATF 8.5.2.1', question: 'Is the lot→SN mapping available in the MES within 30s of entry?', severity: 'MAJOR' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 8.5.2.1', question: 'Does the delivery note / packing list include the customer order reference?', severity: 'MINOR' },
        { category: 'PACKAGING', clauseRef: 'VDA 6.5 §5.3', question: 'Is container fill consistent with the defined Layer Pattern (LP)?', severity: 'MINOR' },
        { category: 'LABELING', clauseRef: 'VDA 6.5 §5.3', question: 'Does the 2D barcode survive cleaning with 70% isopropyl alcohol?', severity: 'MINOR' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 8.5.2.1', question: 'Does the label show the current Control Plan version?', severity: 'MAJOR' },
        { category: 'PACKAGING', clauseRef: 'VDA 6.5 §5.3', question: 'Does the packaging survive an 800mm drop test without damaging the part?', severity: 'MAJOR' },
      ],
    },
    {
      name: 'VDA 6.5 — Traceability & Supplier Conformance',
      description: 'Template for end-to-end traceability and conformance of tier 1 and sub-tier suppliers.',
      locale: 'en',
      version: '1.2',
      items: [
        { category: 'TRACEABILITY', clauseRef: 'IATF 8.5.2.1', question: 'Can the supplier-lot → production-lot → sample-SN chain be reconstructed in the MES?', severity: 'CRITICAL' },
        { category: 'TRACEABILITY', clauseRef: 'IATF 8.5.2.1', question: 'Do critical-material lots have a 3.1 certificate archived and retrievable for 15 years?', severity: 'MAJOR' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 8.3.3.1', question: 'Is the supplier PPAP valid and on the current revision?', severity: 'MAJOR' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 8.3.3.1', question: 'Is the supplier change request (SCR) matrix updated within the last 12 months?', severity: 'MAJOR' },
        { category: 'SAFETY', clauseRef: 'VDA 6.5 §6.1', question: 'Is the safety-relevant characteristics classification ∎ / D shown on the drawing?', severity: 'CRITICAL' },
        { category: 'TRACEABILITY', clauseRef: 'IATF 8.5.2.1', question: 'Is the safety-relevant characteristic stamp visible on the part without disassembly?', severity: 'MAJOR' },
        { category: 'MATERIAL', clauseRef: 'IATF 8.3.3.1', question: 'Does the incoming raw-material label show producer + lot + print date?', severity: 'MAJOR' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 8.3.3.1', question: 'Is the work instruction at point-of-use on the current revision?', severity: 'MAJOR' },
        { category: 'TRACEABILITY', clauseRef: 'IATF 8.5.2.1', question: 'Is a recall simulation performed at least once per year and documented?', severity: 'CRITICAL' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 8.3.3.1', question: 'Is the supplier Control Plan aligned with ours and signed off by both parties?', severity: 'MAJOR' },
      ],
    },
    {
      name: 'IATF 9.2.2.4 — Product Audit Core',
      description: 'Core product audit per IATF 16949 clause 9.2.2.4.',
      locale: 'en',
      version: '1.0',
      items: [
        { category: 'DIMENSIONAL', clauseRef: 'IATF 9.2.2.4', question: 'Out-of-tolerance dimensions <= 0 on the CCs?', severity: 'CRITICAL' },
        { category: 'FUNCTIONAL', clauseRef: 'IATF 9.2.2.4', question: '100% functional test on the safety characteristic?', severity: 'CRITICAL' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 9.2.2.4', question: 'Audit sequence aligned with the current control plan?', severity: 'MAJOR' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 9.2.2.4', question: 'Auditor qualified to VDA 6.5 or equivalent?', severity: 'MAJOR' },
        { category: 'TRACEABILITY', clauseRef: 'IATF 9.2.2.4', question: 'Are evidences archived in a WORM system for at least 15 years after last field service?', severity: 'CRITICAL' },
        { category: 'SAFETY', clauseRef: 'IATF 9.2.2.4', question: 'Is the safety assessment for D/∎ characteristics complete and signed off?', severity: 'CRITICAL' },
        { category: 'DOCUMENTATION', clauseRef: 'IATF 9.2.2.4', question: 'Is the audit report issued within 5 working days of closure?', severity: 'MAJOR' },
        { category: 'DIMENSIONAL', clauseRef: 'IATF 9.2.2.4', question: 'Audit sample size >= 5 parts per lot?', severity: 'MAJOR' },
        { category: 'FUNCTIONAL', clauseRef: 'IATF 9.2.2.4', question: 'No open deviations on the lot under audit?', severity: 'MAJOR' },
        { category: 'MATERIAL', clauseRef: 'IATF 9.2.2.4', question: 'Sample retained for >= 10 years?', severity: 'MAJOR' },
      ],
    },
  ];

  const out: SeedChecklistTemplate[] = [];
  for (const t of templates) {
    const created = await prisma.checklistTemplate.create({
      data: {
        name: t.name,
        description: t.description,
        locale: t.locale,
        version: t.version,
      },
    });
    const itemRows: typeof t.items = t.items;
    const itemData = itemRows.map((it, idx) => ({
      kind: 'TEMPLATE' as const,
      templateId: created.id,
      sequence: idx + 1,
      category: it.category,
      clauseRef: it.clauseRef,
      question: it.question,
      questionKey: `checklist.${created.id}.${idx + 1}`,
      severity: it.severity,
      expectedAnswer: 'OK',
    }));
    await prisma.checklistItem.createMany({ data: itemData });
    const items = await prisma.checklistItem.findMany({ where: { templateId: created.id } });
    out.push({
      id: created.id,
      name: created.name,
      items: items.map((i) => ({
        id: i.id,
        sequence: i.sequence,
        category: i.category,
        clauseRef: i.clauseRef,
        question: i.question,
        severity: i.severity,
      })),
    });
  }
  return out;
}

// ============================================================================
// 6. Audit programs + plans + runs + instance checklist items
// ============================================================================

interface SeedProgram {
  id: string;
  name: string;
  year: number;
  customerId: string | null;
  csrId: string | null;
}
interface SeedPlan {
  id: string;
  programId: string;
  productId: string;
  status: string;
  scheduledFor: Date;
}
interface SeedRun {
  id: string;
  planId: string;
  productId: string;
  status: string;
  leadAuditorId: string;
  startedAt: Date | null;
  completedAt: Date | null;
}

async function seedAuditPrograms(
  products: SeedProduct[],
  csrs: SeedCsr[],
  users: SeedUser[],
): Promise<SeedProgram[]> {
  const qualityMgrs = users.filter((u) => u.role === 'QUALITY_MGR');

  const defs: Array<{ name: string; customerCode?: string; csrCode?: string; clauseRefs: string[]; riskBasis: { method: string; weights: Record<string, number> }; status: string }> = [
    { name: 'VW Formel Q Konkret — Produktaudit 2026', customerCode: 'VW', csrCode: 'VW-FQ-KONKRET-7E-2025', clauseRefs: ['IATF 9.2.2.4', 'VDA 6.5 §3.2', 'FQ Konkret §11.4'], riskBasis: { method: 'FMEA', weights: { severity: 0.5, occurrence: 0.3, detection: 0.2 } }, status: 'EXECUTING' },
    { name: 'BMW Requalification GS 90018-1 — 2026 cycle', customerCode: 'BMW', csrCode: 'BMW-GS-90018-1-2021-11', clauseRefs: ['IATF 8.6.2', 'GS 90018-1 §5'], riskBasis: { method: 'FMEA', weights: { severity: 0.6, occurrence: 0.2, detection: 0.2 } }, status: 'EXECUTING' },
    { name: 'BMW GS 95003 — E/E Reliability 2026', customerCode: 'BMW', csrCode: 'BMW-GS-95003-2022-11', clauseRefs: ['GS 95003 §6', 'ISO 16750', 'LV 124'], riskBasis: { method: 'RISK_MATRIX', weights: { severity: 0.7, occurrence: 0.2, detection: 0.1 } }, status: 'EXECUTING' },
    { name: 'Mercedes-Benz MBST — Product Audit 2026', customerCode: 'MB', csrCode: 'MB-MBST-2020', clauseRefs: ['IATF 9.2.2.4', 'MBST §D/TLD', 'VDA 6.5 §3.2'], riskBasis: { method: 'RISK_MATRIX', weights: { severity: 0.4, occurrence: 0.4, detection: 0.2 } }, status: 'APPROVED' },
    { name: 'Mercedes-Benz MBN 10448 — Field Failure 2026', customerCode: 'MB', csrCode: 'MB-MBN-10448-2022-04', clauseRefs: ['IATF 10.2.5', 'MBN 10448 §5.5'], riskBasis: { method: 'QUALITATIVE', weights: { severity: 0.6, occurrence: 0.2, detection: 0.2 } }, status: 'EXECUTING' },
    { name: 'Audi AP-60 — Prototype Protection 2026', customerCode: 'AUDI', csrCode: 'AUDI-AP-60-2022', clauseRefs: ['AP-60 §4', 'VDA ISA 6.0 (Prototype)'], riskBasis: { method: 'QUALITATIVE', weights: { severity: 0.8, occurrence: 0.1, detection: 0.1 } }, status: 'APPROVED' },
    { name: 'Porsche QuickTest 2026 (6-month)', customerCode: 'POR', csrCode: 'POR-LIEFERANTEN-2024', clauseRefs: ['Porsche SM §Q', 'VDA 6.5 §3.2'], riskBasis: { method: 'RISK_MATRIX', weights: { severity: 0.5, occurrence: 0.3, detection: 0.2 } }, status: 'EXECUTING' },
    { name: 'Stellantis IATF CSR v1 — Product Audit 2026', customerCode: 'STEL', csrCode: 'STLA-CSR-V1-2025-06', clauseRefs: ['STLA CSR §9.2.2.4', 'IATF 9.2.2.4'], riskBasis: { method: 'FMEA', weights: { severity: 0.5, occurrence: 0.3, detection: 0.2 } }, status: 'DRAFT' },
  ];

  const csrByCode = Object.fromEntries(csrs.map((c) => [c.csrId, c] as const));

  const rows: SeedProgram[] = [];
  for (const d of defs) {
    const csr = d.csrCode ? csrByCode[d.csrCode] : undefined;
    const created = await prisma.auditProgram.create({
      data: {
        name: d.name,
        year: 2026,
        customerId: csr?.customerId ?? null,
        csrId: csr?.id ?? null,
        clauseRefs: JSON.stringify(d.clauseRefs),
        riskBasis: JSON.stringify(d.riskBasis),
        status: d.status,
      },
    });
    rows.push({
      id: created.id,
      name: created.name,
      year: created.year,
      customerId: created.customerId,
      csrId: created.csrId,
    });
  }
  return rows;
}

async function seedAuditPlansAndRuns(
  programs: SeedProgram[],
  products: SeedProduct[],
  csrs: SeedCsr[],
  templates: SeedChecklistTemplate[],
  users: SeedUser[],
): Promise<{ plans: SeedPlan[]; runs: SeedRun[] }> {
  const auditors = users.filter((u) => u.role === 'AUDITOR' || u.role === 'QUALITY_MGR');

  const plans: SeedPlan[] = [];
  const runs: SeedRun[] = [];

  // For each program, create 2–3 plans.
  for (const prog of programs) {
    const programCustomer = prog.customerId;
    const eligibleProducts = programCustomer
      ? products.filter((p) => p.customerId === programCustomer)
      : products;
    const chosenProducts = pickN(eligibleProducts.length ? eligibleProducts : products, Math.min(3, Math.max(2, eligibleProducts.length)));

    for (let idx = 0; idx < chosenProducts.length; idx++) {
      const product = chosenProducts[idx]!;
      const statusRoll = rand();
      let status: string;
      let scheduledFor: Date;
      if (statusRoll < 0.5) {
        status = 'DONE';
        scheduledFor = daysAgo(randInt(30, 220));
      } else if (statusRoll < 0.8) {
        status = 'PLANNED';
        scheduledFor = daysFromNow(randInt(7, 150));
      } else {
        status = 'IN_PROGRESS';
        scheduledFor = daysAgo(randInt(3, 25));
      }

      const frequency = pick([6, 12, 24, 9] as const);
      const samplePlan = {
        size: randInt(5, 15),
        method: pick(['RANDOM', 'SYSTEMATIC', 'RISK_BASED'] as const),
        acceptance: 'AQL 0.65 / Ltpd 5.0',
      };
      const scope = {
        categories: pickN(['DIMENSIONAL', 'FUNCTIONAL', 'MATERIAL', 'PACKAGING', 'LABELING', 'TRACEABILITY'] as const, 3),
        productionLines: [product.plantCode],
        clauseRefs: pickN(CLAUSE_REFS, 3),
      };

      const plan = await prisma.auditPlan.create({
        data: {
          programId: prog.id,
          productId: product.id,
          scheduledFor,
          frequencyMonths: frequency,
          scope: JSON.stringify(scope),
          samplePlan: JSON.stringify(samplePlan),
          status,
        },
      });
      plans.push({
        id: plan.id,
        programId: prog.id,
        productId: product.id,
        status,
        scheduledFor,
      });

      // If DONE or IN_PROGRESS, attach a run + checklist instances.
      if (status === 'DONE' || status === 'IN_PROGRESS') {
        const lead = pick(auditors);
        const otherAssignees = pickN(auditors.filter((a) => a.id !== lead.id), randInt(1, 2));

        const startedAt = status === 'DONE' ? daysAgo(randInt(30, 220)) : daysAgo(randInt(2, 25));
        const completedAt = status === 'DONE' ? new Date(startedAt.getTime() + (3 + randInt(0, 4)) * 86400_000) : null;
        const overallResult = status === 'DONE' ? pick(['PASS', 'PASS_WITH_FINDINGS', 'PASS_WITH_FINDINGS', 'FAIL'] as const) : null;

        const run = await prisma.auditRun.create({
          data: {
            planId: plan.id,
            productId: product.id,
            leadAuditorId: lead.id,
            assignees: { connect: otherAssignees.map((a) => ({ id: a.id })) },
            startedAt,
            completedAt,
            status: status === 'DONE' ? pick(['REPORTED', 'SIGNED'] as const) : 'IN_PROGRESS',
            overallResult: overallResult,
            summary:
              status === 'DONE'
                ? `Audit ${prog.name} on part ${product.partNumber} completed. Result: ${overallResult}. Open findings: ${randInt(1, 4)}.`
                : `Audit ${prog.name} in progress — documentation review complete, line inspection ${product.plantCode} on day ${randInt(1, 5)} of 3.`,
            clauseRefs: JSON.stringify(scope.clauseRefs),
            riskScore: randInt(10, 85),
          },
        });

        // Clone a template into instance items on this run.
        const template = pick(templates);
        const itemData = template.items.map((src, seq) => {
          // Distribution: 70% OK, 15% NOK, 15% N/A; response only if past a threshold for IN_PROGRESS.
          const roll = rand();
          let response: string | null = null;
          if (status === 'DONE' || seq / template.items.length < 0.7) {
            if (roll < 0.7) response = 'OK';
            else if (roll < 0.85) response = 'NOK';
            else response = 'N/A';
          }
          return {
            kind: 'INSTANCE',
            templateId: null,
            clonedFromId: src.id,
            planId: plan.id,
            runId: run.id,
            sequence: seq + 1,
            category: src.category,
            clauseRef: src.clauseRef,
            question: src.question,
            questionKey: `audit.${run.id}.${seq + 1}`,
            severity: src.severity,
            expectedAnswer: 'OK',
            response,
            responseNote: response === 'NOK' ? `Deviation detected on ${src.category.toLowerCase()} — see photo evidence.` : null,
            evidenceIds: '[]',
            scoredAt: response ? completedAt ?? startedAt : null,
          };
        });
        await prisma.checklistItem.createMany({ data: itemData });

        runs.push({
          id: run.id,
          planId: plan.id,
          productId: product.id,
          status: run.status,
          leadAuditorId: lead.id,
          startedAt,
          completedAt,
        });
      }
    }
  }

  return { plans, runs };
}

// ============================================================================
// 7. Findings + Nonconformities + 8D CAPA chain
// ============================================================================

interface SeedFinding {
  id: string;
  runId: string;
  classification: string;
  status: string;
  authorId: string;
}
interface SeedNc {
  id: string;
  ncNumber: string;
  findingId: string;
  classification: string;
  status: string;
  ownerId: string;
}

async function seedFindingsAndNcs(runs: SeedRun[], users: SeedUser[]): Promise<{ findings: SeedFinding[]; ncs: SeedNc[] }> {
  const findingAuthors = users.filter((u) => u.role === 'AUDITOR' || u.role === 'QUALITY_MGR' || u.role === 'ADMIN');
  const ncOwners = users.filter((u) => u.role === 'QUALITY_MGR' || u.role === 'SUPPLIER_MGR' || u.role === 'ADMIN');

  const findingsTitlesByClass: Record<string, Array<{ title: string; desc: string; clause: string }>> = {
    A: [
      { title: 'Missing QM signature on current Control Plan', desc: 'The control plan for the part under audit is missing the Quality Manager approval signature. Critical deviation from IATF requirements.', clause: 'IATF 8.3.3.1' },
      { title: 'Safety D characteristic out of tolerance', desc: 'On sample #3 the D characteristic for tightening torque measures 34 Nm against a 40±2 Nm specification. Immediate lot hold.', clause: 'VDA 6.5 §5.1' },
      { title: 'Aztec code unreadable on 3 of 5 parts', desc: 'EOL scan fails on 60% of the audit sample due to ink contamination. Risk of losing lot traceability.', clause: 'IATF 8.5.2.1' },
      { title: 'Material from a non-qualified supplier', desc: 'Primary material lot 0421-MM sourced from a supplier not on the 2026 ASL. Breach of the SCR process.', clause: 'IATF 8.3.3.1' },
      { title: 'Recall simulation not performed in the last 12 months', desc: 'Last recall simulation dates back 14 months. Critical non-conformity on the traceability process.', clause: 'IATF 8.5.2.1' },
      { title: 'Audit package not digitally signed', desc: 'The previous audit report lacks the lead auditor digital signature within 5 days as required by the CSR.', clause: 'IATF 9.2.2.4' },
    ],
    B: [
      { title: 'Dimensional tolerance exceeded on 1 of 5 CCs', desc: 'Inner diameter measurement is 12.03 mm against 12.00±0.02 mm. Single part within the sample.', clause: 'VDA 6.5 §5.1' },
      { title: 'Obsolete work instruction at point of use', desc: 'The assembly station displays WI v2.1, while the current DMS revision is v2.3. Deviation from the released revision.', clause: 'IATF 8.3.3.1' },
      { title: 'Measurement instrument past calibration date', desc: 'Digital caliper SN 4481-B was last calibrated 14 months ago against an annual cycle. Today’s measurements need revalidation.', clause: 'IATF 8.3.3.1' },
      { title: 'Non-compliant packaging used by supplier for 12 months', desc: 'Legacy packaging used instead of the customer-mandated VDA-KLT since last September.', clause: 'VDA 6.5 §5.3' },
      { title: 'Supplier PPAP expired without renewal request', desc: '2023 PPAP from the sub-supplier not yet resubmitted for 2026. Formal request raised to the SQ manager.', clause: 'IATF 8.3.3.1' },
      { title: 'Label missing the Control Plan version', desc: 'Odette label does not show the applied CP revision. Revision traceability is incomplete.', clause: 'IATF 8.5.2.1' },
      { title: 'SPC drift observed across the last 200 measurements', desc: '+0.008 mm shift on the critical dimension over the last 48h. Cpk dropped from 1.55 to 1.12.', clause: 'IATF 8.3.3.1' },
      { title: 'Operator training expired for safety-critical role', desc: 'Three operators on shift A have safety training not renewed for over 18 months.', clause: 'VDA 6.5 §6.1' },
    ],
    C: [
      { title: 'Packaging label missing Control Plan version', desc: 'Version field missing on the shipping label; addition requested in the next print cycle.', clause: 'IATF 8.5.2.1' },
      { title: 'Lot marker colour inconsistent with the standard', desc: 'Blue marking ink used instead of black per SOP. No impact on legibility.', clause: 'IATF 8.5.2.1' },
      { title: 'Packaging layer pattern inverted', desc: 'Layers 4/5 swapped against the packaging sheet. No damage to the part observed.', clause: 'VDA 6.5 §5.3' },
      { title: 'Sample numbering not sequential', desc: 'Audit parts numbered S1-S3-S2-S4-S5 instead of sequential 1..5. Internal handling.', clause: 'IATF 9.2.2.4' },
      { title: 'Document release missing QA countersignature', desc: 'Control plan approved only by the PM, missing the QA signature required by the workflow.', clause: 'IATF 8.3.3.1' },
      { title: 'Master sample revision date not updated', desc: 'Tag on the golden sample shows a verification date 13 months old.', clause: 'IATF 8.3.3.1' },
      { title: 'Audit station lighting below 750 lux', desc: 'Measured 620 lux against an internal requirement of >= 750 lux. Additional lighting requested.', clause: 'VDA 6.5 §6.1' },
      { title: 'SOP formatting not updated to the 2025 template', desc: 'Content is correct but layout does not match the 2025 corporate template.', clause: 'IATF 8.3.3.1' },
    ],
  };

  const findings: SeedFinding[] = [];
  const ncs: SeedNc[] = [];
  const capas: Array<{ capaId: string; ncId: string; classification: string; status: string }> = [];

  // Only runs that are DONE/REPORTED/SIGNED or IN_PROGRESS should carry findings.
  for (const run of runs) {
    const nFindings = randInt(2, 4);
    // Build a classification list honouring the distribution 15% A / 35% B / 50% C.
    const classifications: string[] = [];
    for (let i = 0; i < nFindings; i++) {
      const roll = rand();
      classifications.push(roll < 0.15 ? 'A' : roll < 0.5 ? 'B' : 'C');
    }

    for (const cls of classifications) {
      const entry = pick(findingsTitlesByClass[cls]!);
      const code = nextFindingCode();
      const author = pick(findingAuthors);
      const severity = cls === 'A' ? 'CRITICAL' : cls === 'B' ? 'MAJOR' : 'MINOR';
      const statusRoll = rand();
      const status = statusRoll < 0.5 ? 'CLOSED' : statusRoll < 0.8 ? 'IN_PROGRESS' : 'OPEN';

      const finding = await prisma.finding.create({
        data: {
          runId: run.id,
          authorId: author.id,
          title: `${code} — ${entry.title}`,
          description: entry.desc,
          classification: cls,
          severity,
          clauseRef: entry.clause,
          status,
          evidenceIds: '[]',
          aiSuggested: rand() < 0.3,
          aiConfidence: rand() < 0.3 ? Number((0.6 + rand() * 0.4).toFixed(2)) : null,
        },
      });
      findings.push({ id: finding.id, runId: run.id, classification: cls, status, authorId: author.id });

      // A and B findings frequently get a NC (75% probability); C rarely (20%).
      const shouldSpawnNc = cls === 'A' ? rand() < 0.9 : cls === 'B' ? rand() < 0.75 : rand() < 0.2;
      if (shouldSpawnNc) {
        const ncStatus = status === 'CLOSED' ? 'CLOSED' : pick(['OPEN', 'CONTAINMENT', 'RCA', 'CAPA', 'VERIFICATION'] as const);
        const ncCode = nextNcCode();
        const nc = await prisma.nonconformity.create({
          data: {
            findingId: finding.id,
            ncNumber: ncCode,
            ownerId: pick(ncOwners).id,
            classification: cls,
            escalated: cls === 'A',
            escalatedAt: cls === 'A' ? daysAgo(randInt(1, 60)) : null,
            escalationNote: cls === 'A' ? 'Automatic escalation via OEM CSR — Quality Director notified.' : null,
            status: ncStatus,
            containment:
              ncStatus === 'CLOSED' || ncStatus === 'VERIFICATION' || ncStatus === 'CAPA' || ncStatus === 'RCA'
                ? 'Lot placed on HOLD in the warehouse; 100% segregation with red tag; customer notified within 24h.'
                : null,
            linkedLotIds: '[]',
          },
        });
        ncs.push({ id: nc.id, ncNumber: ncCode, findingId: finding.id, classification: cls, status: ncStatus, ownerId: nc.ownerId });

        // Spawn an 8D CAPA
        const capaStatus =
          ncStatus === 'CLOSED' ? 'CLOSED' : ncStatus === 'VERIFICATION' ? 'VERIFIED' : ncStatus === 'OPEN' ? 'OPEN' : 'IN_PROGRESS';
        const openedAt = daysAgo(randInt(30, 250));
        const targetCloseAt = new Date(openedAt.getTime() + randInt(30, 75) * 86400_000);
        const actualCloseAt = capaStatus === 'CLOSED' ? daysAgo(randInt(1, 45)) : null;
        const capa = await prisma.capaAction.create({
          data: {
            ncId: nc.id,
            openedAt,
            targetCloseAt,
            actualCloseAt,
            effectivenessVerifiedAt: capaStatus === 'CLOSED' || capaStatus === 'VERIFIED' ? (actualCloseAt ?? daysAgo(randInt(1, 30))) : null,
            effectivenessScore: capaStatus === 'CLOSED' || capaStatus === 'VERIFIED' ? Number((0.6 + rand() * 0.4).toFixed(2)) : null,
            status: capaStatus,
          },
        });
        capas.push({ capaId: capa.id, ncId: nc.id, classification: cls, status: capaStatus });
      }
    }
  }

  // Now batch the 8D steps via createMany
  const stepDefs: Array<{ key: string; title: string; desc: string }> = [
    { key: 'D1', title: '8D team formed', desc: 'Cross-functional team set up with Quality, production, SQ, engineering and supplier SQ.' },
    { key: 'D2', title: 'Problem description', desc: 'Problem defined per 5W + 2H with photo evidence and quantified impact.' },
    { key: 'D3', title: 'Containment actions', desc: 'Suspect lots placed on hold, segregation enforced, 100% inspection on field-deployed material.' },
    { key: 'D4', title: 'Root cause', desc: '5-Why and Ishikawa run with the team; root cause approved by the QM.' },
    { key: 'D5', title: 'Selected corrective actions', desc: 'Corrective actions chosen with risk-based prioritisation and CTQ validation.' },
    { key: 'D6', title: 'Action implementation', desc: 'Corrective actions implemented in production with operator training and SOP update.' },
    { key: 'D7', title: 'Recurrence prevention', desc: 'PFMEA/Control Plan updated, lessons learned shared with sister sites.' },
    { key: 'D8', title: 'Team recognition', desc: 'Formal closure; team recognition via letter from the Quality Director.' },
  ];

  // We spread step ownership across users as a proxy for handover.
  const stepOwners = users.filter((u) => u.role === 'QUALITY_MGR' || u.role === 'SUPPLIER_MGR' || u.role === 'AUDITOR');

  type CapaStepRow = {
    capaId: string;
    step: string;
    title: string;
    description: string;
    ownerId: string;
    dueAt: Date;
    doneAt: Date | null;
    status: string;
    evidenceIds: string;
  };
  const stepRows: CapaStepRow[] = [];

  for (const c of capas) {
    // Decide how far this CAPA has progressed: CLOSED = 8, VERIFIED = 7, IN_PROGRESS = 3..6, OPEN = 1.
    let lastDone: number;
    switch (c.status) {
      case 'CLOSED':
        lastDone = 8;
        break;
      case 'VERIFIED':
        lastDone = 7;
        break;
      case 'IN_PROGRESS':
        lastDone = randInt(3, 6);
        break;
      case 'OPEN':
      default:
        lastDone = 1;
        break;
    }

    stepDefs.forEach((s, idx) => {
      const stepNum = idx + 1;
      const stepStatus = stepNum <= lastDone ? 'DONE' : stepNum === lastDone + 1 ? 'IN_PROGRESS' : 'TODO';
      const baseDue = daysAgo(50 - stepNum * 3);
      const done = stepStatus === 'DONE' ? daysAgo(50 - stepNum * 3 + randInt(0, 2)) : null;
      stepRows.push({
        capaId: c.capaId,
        step: s.key,
        title: s.title,
        description: s.desc,
        ownerId: pick(stepOwners).id,
        dueAt: baseDue,
        doneAt: done,
        status: stepStatus,
        evidenceIds: '[]',
      });
    });
  }

  await prisma.capaStep.createMany({ data: stepRows });

  return { findings, ncs };
}

// ============================================================================
// 8. Documents + DocumentChunks
// ============================================================================

interface SeedDocument {
  id: string;
  type: string;
  reference: string;
  title: string;
}

async function seedDocuments(
  products: SeedProduct[],
  suppliers: SeedSupplier[],
  csrs: SeedCsr[],
  customers: SeedCustomer[],
  runs: SeedRun[],
): Promise<SeedDocument[]> {
  const docs: Array<{
    type: string;
    title: string;
    reference: string;
    version: string;
    effectiveFrom: Date;
    locale: string;
    supplierId?: string;
    mimeType: string;
  }> = [];

  // ~20 Control Plans (1-2 per product)
  for (const p of products) {
    docs.push({
      type: 'CONTROL_PLAN',
      title: `Control Plan — ${p.partNumber}`,
      reference: `CP-${p.partNumber}-v3.${randInt(0, 3)}`,
      version: `3.${randInt(0, 3)}`,
      effectiveFrom: daysAgo(randInt(30, 600)),
      locale: 'it',
      mimeType: 'application/pdf',
    });
    if (p.safetyRelevant && rand() < 0.7) {
      docs.push({
        type: 'CONTROL_PLAN',
        title: `Control Plan — ${p.partNumber} (Safety-Relevant Appendix)`,
        reference: `CP-${p.partNumber}-SR-v1.${randInt(0, 2)}`,
        version: `1.${randInt(0, 2)}`,
        effectiveFrom: daysAgo(randInt(30, 400)),
        locale: 'it',
        mimeType: 'application/pdf',
      });
    }
  }

  // ~15 Work Instructions
  for (let i = 0; i < 15; i++) {
    const p = pick(products);
    docs.push({
      type: 'WORK_INSTRUCTION',
      title: `Work Instruction — ${p.partNumber} — Step ${randInt(10, 90)}`,
      reference: `WI-${p.partNumber}-S${i}-v${randInt(1, 3)}.${randInt(0, 5)}`,
      version: `${randInt(1, 3)}.${randInt(0, 5)}`,
      effectiveFrom: daysAgo(randInt(30, 720)),
      locale: i % 3 === 0 ? 'en' : 'it',
      mimeType: 'application/pdf',
    });
  }

  // ~10 Audit reports from completed runs
  const completedRuns = runs.filter((r) => r.status === 'REPORTED' || r.status === 'SIGNED').slice(0, 10);
  completedRuns.forEach((r, idx) => {
    docs.push({
      type: 'AUDIT_REPORT',
      title: `Audit Report — Run ${r.id.slice(-6)}`,
      reference: `AR-2026-${String(idx + 1).padStart(4, '0')}`,
      version: '1.0',
      effectiveFrom: r.completedAt ?? daysAgo(randInt(5, 90)),
      locale: 'it',
      mimeType: 'application/pdf',
    });
  });

  // Supplier certificates (one per top-10 suppliers)
  suppliers.slice(0, 10).forEach((s, idx) => {
    docs.push({
      type: 'SUPPLIER_CERT',
      title: `Certificate of conformance — ${s.name}`,
      reference: `SC-${s.code}-IATF-2026-${String(idx + 1).padStart(3, '0')}`,
      version: '1.0',
      effectiveFrom: daysAgo(randInt(90, 400)),
      locale: 'en',
      supplierId: s.id,
      mimeType: 'application/pdf',
    });
  });

  // 15 CSR docs (one per CSR)
  csrs.forEach((c, idx) => {
    docs.push({
      type: 'CSR',
      title: `CSR ${c.customerCode} — ${c.title}`,
      reference: `CSR-${c.customerCode}-${String(idx + 1).padStart(3, '0')}`,
      version: `2.${randInt(0, 4)}`,
      effectiveFrom: daysAgo(randInt(60, 360)),
      locale: 'en',
      mimeType: 'application/pdf',
    });
  });

  // ~10 PFMEA + Spec documents
  for (let i = 0; i < 10; i++) {
    const p = pick(products);
    docs.push({
      type: i % 2 === 0 ? 'PFMEA' : 'STANDARD',
      title: i % 2 === 0 ? `PFMEA — ${p.family} ${p.partNumber}` : `Technical specification — ${p.family} ${p.partNumber}`,
      reference: `${i % 2 === 0 ? 'PFMEA' : 'SPEC'}-${p.partNumber}-v${randInt(1, 4)}.${randInt(0, 5)}`,
      version: `${randInt(1, 4)}.${randInt(0, 5)}`,
      effectiveFrom: daysAgo(randInt(90, 700)),
      locale: i % 3 === 0 ? 'en' : 'it',
      mimeType: 'application/pdf',
    });
  }

  // ~5 SOPs
  for (let i = 0; i < 5; i++) {
    docs.push({
      type: 'SOP',
      title: `SOP — ${pick(['Product', 'Process', 'System'] as const)} audit procedure ${i + 1}`,
      reference: `SOP-QUAL-${String(i + 1).padStart(3, '0')}-v${randInt(1, 3)}`,
      version: `${randInt(1, 3)}.0`,
      effectiveFrom: daysAgo(randInt(200, 1200)),
      locale: 'it',
      mimeType: 'application/pdf',
    });
  }

  // Batch-insert documents. SQLite in Prisma 5.22 does not accept skipDuplicates,
  // but references above are unique by construction so duplicates cannot occur.
  const data = docs.map((d) => ({
    type: d.type,
    title: d.title,
    reference: d.reference,
    version: d.version,
    effectiveFrom: d.effectiveFrom,
    locale: d.locale,
    storageHash: shortHash(d.reference + d.version),
    mimeType: d.mimeType,
    supplierId: d.supplierId,
    filePath: `/storage/documents/${d.reference}.pdf`,
  }));
  await prisma.document.createMany({ data });

  const created = await prisma.document.findMany();
  const out: SeedDocument[] = created.map((d) => ({ id: d.id, type: d.type, reference: d.reference, title: d.title }));

  // Link control-plan docs to products
  for (const p of products) {
    const cpDoc = created.find((d) => d.type === 'CONTROL_PLAN' && d.reference.includes(p.partNumber));
    if (cpDoc) {
      await prisma.product.update({ where: { id: p.id }, data: { controlPlanDocId: cpDoc.id, controlPlanRef: cpDoc.reference } });
    }
  }

  // Link CSR docs back to CustomerRequirement rows
  for (const c of csrs) {
    const csrDoc = created.find((d) => d.type === 'CSR' && d.title.includes(c.title));
    if (csrDoc) {
      await prisma.customerRequirement.update({ where: { id: c.id }, data: { documentId: csrDoc.id } });
    }
  }

  return out;
}

async function seedDocumentChunks(docs: SeedDocument[]): Promise<number> {
  const chunkSamples: Array<(ref: string, seq: number) => string> = [
    (ref, seq) => `To guarantee lot/batch traceability per IATF clause 8.5.2.1, every sample part referenced by document ${ref} must be recorded with lot number, test station and timestamp. Section ${seq} describes the procedure applicable to the release process.`,
    (ref, seq) => `Control Plan ${ref} defines, for each critical characteristic (CC) and safety characteristic (D), the control method, the calibrated instrument and the sampling frequency required by VDA 6.5 §5.1. Item ${seq}.`,
    (ref, seq) => `The Process FMEA linked to ${ref} sets a maximum admissible residual RPN of 100. Failure modes with severity 9 or 10 always require 100% inspection. Reference IATF 8.3.3.1, paragraph ${seq}.`,
    (ref, seq) => `The customer CSR defined in document ${ref} states that every product audit must be conducted by a Lead Auditor qualified to VDA 6.5, with 24-hour escalation for class A/B classifications. Section ${seq}.`,
    (ref, seq) => `Work Instruction ${ref}: the operator performs the visual check of the lot code using the Aztec scanner with a minimum read rate of 99.5%. Any deviation triggers the containment workflow. Step ${seq}.`,
    (ref, seq) => `Audit Report ${ref} highlights ${randInt(1, 4)} non-conformities open at closure. Of these, the most severe is class B per IATF 9.2.2.4. Finding ${seq}.`,
    (ref, seq) => `Certificate of conformance ${ref} attests that the supplier operates an IATF 16949 quality system valid until ${(new Date().getUTCFullYear() + 2).toString()}. Includes audit plan and safety characteristics list. Clause ${seq}.`,
    (ref, seq) => `SOP ${ref} defines the workflow from opening of the non-conformity through D6 effectiveness verification of the 8D cycle, with a weekly review cadence. Step ${seq}.`,
    (ref, seq) => `Paragraph ${seq} of document ${ref} reminds that all photo evidence is archived in WORM storage for a minimum of 15 years, in compliance with VDA 6.5 §5.2.`,
    (ref, seq) => `Technical specification ${ref}, item ${seq}: dimensional tolerances are cumulative, maximum runout is ±0.02 mm on the nominal diameter; control via qualified CMM.`,
  ];

  const rows: Array<{
    documentId: string;
    sequence: number;
    text: string;
    tokens: number;
    pageFrom: number;
    pageTo: number;
    headingPath: string;
    embedding: string;
  }> = [];

  for (const d of docs) {
    const chunks = 5;
    for (let i = 1; i <= chunks; i++) {
      const text = pick(chunkSamples)(d.reference, i);
      rows.push({
        documentId: d.id,
        sequence: i,
        text,
        tokens: Math.max(35, Math.floor(text.length / 4)),
        pageFrom: i,
        pageTo: i,
        headingPath: `${d.type} > Section ${i}`,
        embedding: fakeEmbedding(text),
      });
    }
  }

  // createMany can handle large volumes easily on SQLite
  await prisma.documentChunk.createMany({ data: rows });
  return rows.length;
}

// ============================================================================
// 9. Evidence
// ============================================================================

async function seedEvidence(findings: SeedFinding[], ncs: SeedNc[]): Promise<number> {
  const rows: Array<{
    kind: string;
    label: string;
    path: string;
    sha256: string;
    worm: boolean;
    metadata: string;
  }> = [];
  let counter = 0;

  for (const f of findings) {
    const evCount = randInt(1, 2);
    for (let i = 0; i < evCount; i++) {
      counter += 1;
      const kind = pick(['IMAGE', 'PDF', 'MEASUREMENT'] as const);
      const ext = kind === 'IMAGE' ? 'jpg' : kind === 'PDF' ? 'pdf' : 'csv';
      rows.push({
        kind,
        label: `Finding ${f.id.slice(-6)} evidence — #${i + 1}`,
        path: `/storage/evidence/finding/${f.id}/${counter}.${ext}`,
        sha256: shortHash(`${f.id}-${counter}`, 40),
        worm: f.status === 'CLOSED',
        metadata: JSON.stringify({ subjectType: 'Finding', subjectId: f.id, captureStation: pick(['EOL-01', 'LAB-01', 'AUDIT-OFFICE']) }),
      });
    }
  }
  for (const nc of ncs) {
    counter += 1;
    rows.push({
      kind: 'PDF',
      label: `8D ${nc.ncNumber} — Containment evidence`,
      path: `/storage/evidence/nc/${nc.id}/${counter}.pdf`,
      sha256: shortHash(`${nc.id}-${counter}`, 40),
      worm: nc.status === 'CLOSED',
      metadata: JSON.stringify({ subjectType: 'Nonconformity', subjectId: nc.id, step: '8D-D3' }),
    });
  }

  await prisma.evidence.createMany({ data: rows });
  return rows.length;
}

// ============================================================================
// 10. Lots + TestResults + VisionInspections + VisionDefects
// ============================================================================

interface SeedLot {
  id: string;
  lotNumber: string;
  productId: string;
  supplierId: string | null;
  producedAt: Date;
}

async function seedLots(products: SeedProduct[], suppliers: SeedSupplier[]): Promise<SeedLot[]> {
  const count = 300;
  const rows: Array<{
    lotNumber: string;
    productId: string;
    supplierId: string | null;
    quantity: number;
    producedAt: Date;
    releasedAt: Date | null;
    status: string;
    traceabilityDepth: number;
  }> = [];

  for (let i = 0; i < count; i++) {
    const product = pick(products);
    const supplier = rand() < 0.7 ? pick(suppliers) : null;
    const plant = product.plantCode.split('-')[0]!; // "TOR" or "WOB"
    const producedAt = daysAgo(randInt(1, 180));
    const statusRoll = rand();
    let status: string;
    let releasedAt: Date | null = null;
    if (statusRoll < 0.7) {
      status = 'RELEASED';
      releasedAt = new Date(producedAt.getTime() + randInt(1, 5) * 86400_000);
    } else if (statusRoll < 0.82) {
      status = 'HOLD';
    } else if (statusRoll < 0.9) {
      status = 'UNDER_REVIEW' === 'UNDER_REVIEW' ? 'HOLD' : 'HOLD'; // schema doesn't have UNDER_REVIEW → use IN_PROCESS
    } else if (statusRoll < 0.95) {
      status = 'REJECTED';
    } else {
      status = 'IN_PROCESS';
    }

    rows.push({
      lotNumber: nextLotCode(plant),
      productId: product.id,
      supplierId: supplier?.id ?? null,
      quantity: randInt(50, 3000),
      producedAt,
      releasedAt,
      status,
      traceabilityDepth: randInt(1, 4),
    });
  }

  await prisma.lot.createMany({ data: rows });
  const created = await prisma.lot.findMany({ orderBy: { producedAt: 'asc' } });
  return created.map((l) => ({
    id: l.id,
    lotNumber: l.lotNumber,
    productId: l.productId,
    supplierId: l.supplierId,
    producedAt: l.producedAt,
  }));
}

async function seedTestResults(lots: SeedLot[]): Promise<number> {
  const testTypes: Array<{ char: string; unit: string; target: number; sigma: number; tolerance: number }> = [
    { char: 'shaft_diameter_mm', unit: 'mm', target: 12.0, sigma: 0.008, tolerance: 0.02 },
    { char: 'torque_nm', unit: 'Nm', target: 40.0, sigma: 0.6, tolerance: 2.5 },
    { char: 'voltage_v', unit: 'V', target: 12.0, sigma: 0.08, tolerance: 0.35 },
    { char: 'resistance_ohm', unit: 'Ω', target: 48.0, sigma: 0.3, tolerance: 1.2 },
    { char: 'force_n', unit: 'N', target: 120.0, sigma: 2.5, tolerance: 8 },
    { char: 'temp_c', unit: '°C', target: 70.0, sigma: 0.9, tolerance: 4 },
  ];

  const rows: Array<{
    lotId: string;
    characteristic: string;
    unit: string;
    value: number;
    usl: number;
    lsl: number;
    target: number;
    sigma: number;
    pass: boolean;
    measuredAt: Date;
    instrumentId: string | null;
    operatorId: string | null;
  }> = [];

  let totalRows = 0;

  // Pick ~3% of lots to inject an anomaly
  const anomalyLots = new Set<string>();
  const nAnomalies = Math.floor(lots.length * 0.03);
  for (let i = 0; i < nAnomalies; i++) {
    anomalyLots.add(pick(lots).id);
  }

  for (const lot of lots) {
    const nMeasurements = randInt(8, 12);
    const hasAnomaly = anomalyLots.has(lot.id);
    for (let i = 0; i < nMeasurements; i++) {
      const t = testTypes[i % testTypes.length]!;
      const usl = t.target + t.tolerance;
      const lsl = t.target - t.tolerance;
      let value: number;
      if (hasAnomaly && i === 0) {
        // Inject drift — shift by sigma*3
        value = randNormal(t.target + t.sigma * 3.2, t.sigma);
      } else {
        value = randNormal(t.target, t.sigma);
      }
      const pass = value >= lsl && value <= usl;
      const measuredAt = new Date(lot.producedAt.getTime() + randInt(0, 4) * 86400_000 + i * 3600_000);
      rows.push({
        lotId: lot.id,
        characteristic: t.char,
        unit: t.unit,
        value: Number(value.toFixed(4)),
        usl: Number(usl.toFixed(4)),
        lsl: Number(lsl.toFixed(4)),
        target: Number(t.target.toFixed(4)),
        sigma: Number(t.sigma.toFixed(4)),
        pass,
        measuredAt,
        instrumentId: `INSTR-${String(randInt(1, 20)).padStart(3, '0')}`,
        operatorId: `OP-${String(randInt(1, 30)).padStart(3, '0')}`,
      });
      totalRows += 1;

      // Flush rows in batches to keep the transaction small.
      if (rows.length >= 500) {
        await prisma.testResult.createMany({ data: rows });
        rows.length = 0;
      }
    }
  }

  if (rows.length > 0) {
    await prisma.testResult.createMany({ data: rows });
  }

  return totalRows;
}

async function seedVisionInspections(lots: SeedLot[], products: SeedProduct[], users: SeedUser[]): Promise<{ inspections: number; defects: number }> {
  const reviewers = users.filter((u) => u.role === 'QUALITY_MGR' || u.role === 'ADMIN');

  const nInspections = 60;
  const chosenLots = pickN(lots, Math.min(nInspections, lots.length));

  let inspectionCount = 0;
  let defectCount = 0;

  for (let i = 0; i < nInspections; i++) {
    const lot = chosenLots[i % chosenLots.length]!;
    const product = products.find((p) => p.id === lot.productId)!;
    const ts = new Date(lot.producedAt.getTime() + randInt(1, 48) * 3600_000);
    const roll = rand();
    let overallDefectClass: string | null = null;
    let nDefects = 0;
    if (roll < 0.35) {
      overallDefectClass = null; // PASS
      nDefects = 0;
    } else if (roll < 0.7) {
      overallDefectClass = 'C';
      nDefects = randInt(2, 3);
    } else if (roll < 0.92) {
      overallDefectClass = 'B';
      nDefects = randInt(3, 4);
    } else {
      overallDefectClass = 'A';
      nDefects = randInt(4, 5);
    }

    const reviewer = rand() < 0.6 ? pick(reviewers) : null;

    const inspection = await prisma.visionInspection.create({
      data: {
        productId: product.id,
        lotId: lot.id,
        imagePath: `/vision/inspections/V-${String(i + 1).padStart(5, '0')}.jpg`,
        imageSha256: shortHash(`vision-${lot.id}-${i}`, 40),
        capturedAt: ts,
        station: pick(['EOL-VISION-01', 'EOL-VISION-02', 'IN-LINE-CAM-A'] as const),
        overallDefectClass,
        confidence: Number((0.72 + rand() * 0.27).toFixed(3)),
        reviewedById: reviewer?.id ?? null,
        reviewedAt: reviewer ? new Date(ts.getTime() + 24 * 3600_000) : null,
        humanAgrees: reviewer ? rand() < 0.85 : null,
      },
    });
    inspectionCount += 1;

    if (nDefects > 0) {
      const defectRows: Array<{
        inspectionId: string;
        label: string;
        defectClass: string;
        bboxX: number;
        bboxY: number;
        bboxW: number;
        bboxH: number;
        confidence: number;
      }> = [];
      for (let j = 0; j < nDefects; j++) {
        defectRows.push({
          inspectionId: inspection.id,
          label: pick(DEFECT_LABELS),
          defectClass: overallDefectClass!,
          bboxX: randInt(5, 80),
          bboxY: randInt(5, 80),
          bboxW: randInt(4, 15),
          bboxH: randInt(4, 15),
          confidence: Number((0.62 + rand() * 0.37).toFixed(3)),
        });
      }
      await prisma.visionDefect.createMany({ data: defectRows });
      defectCount += defectRows.length;
    }
  }

  return { inspections: inspectionCount, defects: defectCount };
}

// ============================================================================
// 11. Traceability graph
// ============================================================================

async function seedTraceability(
  lots: SeedLot[],
  products: SeedProduct[],
  suppliers: SeedSupplier[],
  runs: SeedRun[],
  findings: SeedFinding[],
  docs: SeedDocument[],
): Promise<{ nodes: number; edges: number }> {
  // Build ~300 nodes across kinds + ~500 edges. Focus on 4 "hero" lots with
  // dense interconnection (supplier → lot → run → finding) to make the graph
  // demonstrably navigable.
  const heroLots = pickN(lots, 4);

  type NodeRow = { kind: string; refId: string; label: string; metadata: string };
  const nodeRows: NodeRow[] = [];
  const seen = new Set<string>();

  function addNode(kind: string, refId: string, label: string, metadata: object = {}): string {
    const k = `${kind}|${refId}`;
    if (!seen.has(k)) {
      seen.add(k);
      nodeRows.push({ kind, refId, label, metadata: JSON.stringify(metadata) });
    }
    return k;
  }

  // Seed supplier nodes (all suppliers)
  for (const s of suppliers) {
    addNode('SUPPLIER', s.id, s.name, { code: s.code, risk: s.riskScore });
  }
  // Products as PART
  for (const p of products) {
    addNode('PART', p.id, p.partNumber, { family: p.family });
  }
  // Documents
  for (const d of docs.slice(0, 40)) {
    addNode('DOCUMENT', d.id, d.title, { type: d.type });
  }
  // Runs → AUDIT
  for (const r of runs) {
    addNode('AUDIT', r.id, `Audit ${r.id.slice(-6)}`, { status: r.status });
  }
  // Findings
  for (const f of findings.slice(0, 30)) {
    addNode('FINDING', f.id, `Finding ${f.id.slice(-6)}`, { class: f.classification });
  }

  // Up to 200 random lots as LOT nodes
  const lotSubset = pickN(lots, Math.min(200, lots.length));
  for (const l of lotSubset) {
    addNode('LOT', l.id, l.lotNumber, {});
  }
  // Add hero lots if not already
  for (const l of heroLots) {
    addNode('LOT', l.id, l.lotNumber, { hero: true });
  }

  // TEST/PROCESS nodes — synthetic identifiers so edges have somewhere to point
  for (let i = 0; i < 15; i++) {
    addNode('TEST', `test-${i + 1}`, `Test station ${i + 1}`, {});
  }
  for (let i = 0; i < 10; i++) {
    addNode('PROCESS', `proc-${i + 1}`, `Process cell ${i + 1}`, {});
  }

  // Write nodes
  await prisma.traceabilityNode.createMany({ data: nodeRows });
  const nodeByKey = await prisma.traceabilityNode.findMany();
  const nodeIdByKey = new Map<string, string>();
  for (const n of nodeByKey) nodeIdByKey.set(`${n.kind}|${n.refId}`, n.id);

  // Build edges
  type EdgeRow = { fromId: string; toId: string; relation: string; weight: number };
  const edgeRows: EdgeRow[] = [];

  function addEdge(fromKey: string, toKey: string, relation: string, weight = 1.0): void {
    const fromId = nodeIdByKey.get(fromKey);
    const toId = nodeIdByKey.get(toKey);
    if (!fromId || !toId) return;
    edgeRows.push({ fromId, toId, relation, weight });
  }

  // For each lot in subset, connect supplier → lot → product
  for (const l of lotSubset) {
    if (l.supplierId) addEdge(`LOT|${l.id}`, `SUPPLIER|${l.supplierId}`, 'SUPPLIED_BY', 1.0);
    addEdge(`LOT|${l.id}`, `PART|${l.productId}`, 'PART_OF', 1.0);
  }

  // For hero lots, densify: supplier → lot → test → audit → finding → document
  for (const l of heroLots) {
    if (l.supplierId) addEdge(`LOT|${l.id}`, `SUPPLIER|${l.supplierId}`, 'SUPPLIED_BY', 2.0);
    addEdge(`LOT|${l.id}`, `PART|${l.productId}`, 'PART_OF', 2.0);
    // Random test stations
    for (let i = 0; i < 3; i++) {
      addEdge(`LOT|${l.id}`, `TEST|test-${randInt(1, 15)}`, 'TESTED_IN', 1.5);
    }
    // Audits from the product
    const productRuns = runs.filter((r) => r.productId === l.productId).slice(0, 2);
    for (const r of productRuns) {
      addEdge(`LOT|${l.id}`, `AUDIT|${r.id}`, 'AUDITED_BY', 1.5);
      const runFindings = findings.filter((f) => f.runId === r.id).slice(0, 2);
      for (const f of runFindings) {
        addEdge(`AUDIT|${r.id}`, `FINDING|${f.id}`, 'DERIVED_FROM', 1.2);
      }
    }
  }

  // Connect runs → findings broadly
  for (const f of findings.slice(0, 30)) {
    addEdge(`AUDIT|${f.runId}`, `FINDING|${f.id}`, 'DERIVED_FROM', 1.0);
  }

  // Connect products → control-plan doc
  for (const p of products) {
    const cpDoc = docs.find((d) => d.type === 'CONTROL_PLAN' && d.reference.includes(p.partNumber));
    if (cpDoc) addEdge(`PART|${p.id}`, `DOCUMENT|${cpDoc.id}`, 'DERIVED_FROM', 1.0);
  }

  // Connect some random audits to documents (the audit report)
  for (let i = 0; i < 20; i++) {
    const r = pick(runs);
    const d = pick(docs.filter((x) => x.type === 'AUDIT_REPORT')) ?? pick(docs);
    addEdge(`AUDIT|${r.id}`, `DOCUMENT|${d.id}`, 'DERIVED_FROM', 0.8);
  }

  // Flush
  const batchSize = 500;
  for (let i = 0; i < edgeRows.length; i += batchSize) {
    await prisma.traceabilityEdge.createMany({ data: edgeRows.slice(i, i + batchSize) });
  }

  return { nodes: nodeRows.length, edges: edgeRows.length };
}

// ============================================================================
// 12. Audit packages, AI suggestions, CSR gaps, activity log
// ============================================================================

async function seedAuditPackages(runs: SeedRun[], users: SeedUser[], docs: SeedDocument[]): Promise<number> {
  const signers = users.filter((u) => u.role === 'QUALITY_MGR' || u.role === 'ADMIN');
  const signedRuns = runs.filter((r) => r.status === 'SIGNED').slice(0, 5);
  const draftRuns = runs.filter((r) => r.status === 'REPORTED').slice(0, 2);

  const rows: Array<{
    runId: string;
    version: number;
    manifest: string;
    contentHash: string;
    signedAt: Date | null;
    signedById: string | null;
    signature: string | null;
    worm: boolean;
    exportPath: string | null;
  }> = [];

  for (const r of signedRuns) {
    const signer = pick(signers);
    const signedAt = r.completedAt ?? daysAgo(randInt(5, 100));
    const contentHash = shortHash(`${r.id}-signed`, 40);
    rows.push({
      runId: r.id,
      version: 1,
      manifest: JSON.stringify({
        runId: r.id,
        documents: docs.slice(0, 3).map((d) => d.id),
        evidenceRefs: [`EV-${shortHash(r.id, 8)}`],
        checklistCompleteness: 1.0,
      }),
      contentHash,
      signedAt,
      signedById: signer.id,
      signature: shortHash(`sig-${r.id}`, 32),
      worm: true,
      exportPath: `/storage/packages/${r.id}.zip`,
    });
  }
  for (const r of draftRuns) {
    rows.push({
      runId: r.id,
      version: 1,
      manifest: JSON.stringify({
        runId: r.id,
        documents: docs.slice(0, 2).map((d) => d.id),
        evidenceRefs: [],
        checklistCompleteness: 0.8,
      }),
      contentHash: shortHash(`${r.id}-draft`, 40),
      signedAt: null,
      signedById: null,
      signature: null,
      worm: false,
      exportPath: null,
    });
  }

  if (rows.length > 0) {
    await prisma.auditPackage.createMany({ data: rows });
  }
  return rows.length;
}

async function seedAiSuggestions(
  findings: SeedFinding[],
  ncs: SeedNc[],
  runs: SeedRun[],
  users: SeedUser[],
  docs: SeedDocument[],
): Promise<number> {
  const reviewers = users.filter((u) => u.role === 'QUALITY_MGR' || u.role === 'ADMIN');

  const rows: Array<{
    kind: string;
    subjectType: string;
    subjectId: string;
    payload: string;
    citations: string;
    confidence: number;
    rationale: string;
    reviewedById: string | null;
    reviewedAt: Date | null;
    accepted: boolean | null;
  }> = [];

  // DEFECT_CLASS suggestions on findings
  for (const f of findings.slice(0, 15)) {
    const reviewed = rand() < 0.6;
    rows.push({
      kind: 'DEFECT_CLASS',
      subjectType: 'Finding',
      subjectId: f.id,
      payload: JSON.stringify({ suggested: f.classification, score: Number((0.7 + rand() * 0.28).toFixed(2)) }),
      citations: JSON.stringify([{ documentId: pick(docs).id, quote: 'Severity classification per IATF 9.2.2.4', pageFrom: randInt(1, 12), pageTo: randInt(1, 12) }]),
      confidence: Number((0.65 + rand() * 0.33).toFixed(2)),
      rationale: `The finding shows symptoms typical of class ${f.classification}: ${f.classification === 'A' ? 'critical' : f.classification === 'B' ? 'major' : 'minor'} severity with recurring occurrence in the lot bucket.`,
      reviewedById: reviewed ? pick(reviewers).id : null,
      reviewedAt: reviewed ? daysAgo(randInt(1, 45)) : null,
      accepted: reviewed ? rand() < 0.82 : null,
    });
  }

  // ROOT_CAUSE suggestions on NCs
  for (const nc of ncs.slice(0, 12)) {
    const reviewed = rand() < 0.5;
    rows.push({
      kind: 'ROOT_CAUSE',
      subjectType: 'Nonconformity',
      subjectId: nc.id,
      payload: JSON.stringify({ candidates: [
        'Process drift on torque tightening due to wear on the tooling tip',
        'Residual surface contamination from a partial wash cycle',
        'Expired calibration on the critical measurement instrument',
      ] }),
      citations: JSON.stringify([{ documentId: pick(docs).id, quote: 'SPC shift over the last 48h', pageFrom: 3, pageTo: 5 }]),
      confidence: Number((0.58 + rand() * 0.35).toFixed(2)),
      rationale: 'Cross-analysis of SPC and calibration data indicates a linear drift during the last production shift.',
      reviewedById: reviewed ? pick(reviewers).id : null,
      reviewedAt: reviewed ? daysAgo(randInt(1, 30)) : null,
      accepted: reviewed ? rand() < 0.72 : null,
    });
  }

  // CAPA_DRAFT suggestions on NCs
  for (const nc of ncs.slice(0, 8)) {
    rows.push({
      kind: 'CAPA_DRAFT',
      subjectType: 'Nonconformity',
      subjectId: nc.id,
      payload: JSON.stringify({ steps: ['D1: form team', 'D2: describe problem', 'D3: containment: lot hold', 'D4: RCA with 5-Why', 'D5: corrective action plan'] }),
      citations: JSON.stringify([]),
      confidence: Number((0.6 + rand() * 0.3).toFixed(2)),
      rationale: 'Draft 8D proposed based on the recurring pattern observed on the product family.',
      reviewedById: null,
      reviewedAt: null,
      accepted: null,
    });
  }

  // ANOMALY suggestions on audit programs/runs (here we attach to runs)
  for (const r of runs.slice(0, 5)) {
    rows.push({
      kind: 'ANOMALY',
      subjectType: 'AuditProgram',
      subjectId: r.id,
      payload: JSON.stringify({ metric: 'Cpk', last: 1.05, target: 1.33, shiftBucket: 'T3' }),
      citations: JSON.stringify([{ documentId: pick(docs).id, quote: 'Minimum Cpk 1.33', pageFrom: 2, pageTo: 2 }]),
      confidence: Number((0.73 + rand() * 0.25).toFixed(2)),
      rationale: 'Cpk drops below target across the last 3 measurement sessions — flag a process review.',
      reviewedById: null,
      reviewedAt: null,
      accepted: null,
    });
  }

  await prisma.aiSuggestion.createMany({ data: rows });
  return rows.length;
}

async function seedCsrGaps(csrs: SeedCsr[], programs: SeedProgram[]): Promise<number> {
  const defs: Array<{ csrIdx: number; programIdx: number; requirement: string; severity: string; status: string; notes: string }> = [
    { csrIdx: 0, programIdx: 0, requirement: 'Control Plan signed within 5 days of PPAP release', severity: 'MAJOR', status: 'OPEN', notes: 'Two VW parts without QM signature on the current CP.' },
    { csrIdx: 1, programIdx: 0, requirement: 'Escalation within 24h for class A/B', severity: 'CRITICAL', status: 'OPEN', notes: 'Three historical cases escalated beyond 36h in the last quarter.' },
    { csrIdx: 3, programIdx: 1, requirement: 'Six-month audit on the BRAKE_CALIPER family', severity: 'MAJOR', status: 'OPEN', notes: 'Last BMW audit 9 months ago, outside the CSR window.' },
    { csrIdx: 5, programIdx: 2, requirement: 'Monthly QDX data exchange with Mercedes-Benz', severity: 'MAJOR', status: 'RESOLVED', notes: 'QDX integration restored as of 01/03.' },
    { csrIdx: 7, programIdx: 3, requirement: 'Allradaudit executed on all quattro parts', severity: 'MAJOR', status: 'OPEN', notes: 'One part not audited in 2026.' },
    { csrIdx: 9, programIdx: 4, requirement: 'Risk scoring refreshed for every Porsche audit', severity: 'MAJOR', status: 'OPEN', notes: 'Two programs with risk score not recomputed for 90 days.' },
    { csrIdx: 11, programIdx: 5, requirement: 'Annual Stellantis CSL-IVP', severity: 'MAJOR', status: 'RISK_ACCEPTED', notes: 'Slip to Q3 2026 agreed with the customer.' },
    { csrIdx: 2, programIdx: 6, requirement: 'Aztec label read rate >99.5%', severity: 'CRITICAL', status: 'OPEN', notes: 'Reading rate 98.2% on the night shift.' },
  ];

  const rows = defs
    .filter((d) => d.csrIdx < csrs.length && d.programIdx < programs.length)
    .map((d) => ({
      programId: programs[d.programIdx]!.id,
      csrId: csrs[d.csrIdx]!.id,
      requirement: d.requirement,
      evidenceRefIds: '[]',
      status: d.status,
      severity: d.severity,
      notes: d.notes,
      detectedAt: daysAgo(randInt(5, 180)),
      resolvedAt: d.status === 'RESOLVED' ? daysAgo(randInt(1, 30)) : null,
    }));

  await prisma.csrGap.createMany({ data: rows });
  return rows.length;
}

async function seedActivityLog(
  users: SeedUser[],
  runs: SeedRun[],
  findings: SeedFinding[],
  ncs: SeedNc[],
  plans: SeedPlan[],
  docs: SeedDocument[],
): Promise<number> {
  const actions: Array<{ action: string; entityType: string; ids: () => string | undefined }> = [
    { action: 'audit.plan.create', entityType: 'AuditPlan', ids: () => pick(plans)?.id },
    { action: 'audit.run.start', entityType: 'AuditRun', ids: () => pick(runs)?.id },
    { action: 'audit.run.complete', entityType: 'AuditRun', ids: () => pick(runs)?.id },
    { action: 'finding.create', entityType: 'Finding', ids: () => pick(findings)?.id },
    { action: 'finding.close', entityType: 'Finding', ids: () => pick(findings)?.id },
    { action: 'nc.open', entityType: 'Nonconformity', ids: () => pick(ncs)?.id },
    { action: 'nc.capa.step.update', entityType: 'Nonconformity', ids: () => pick(ncs)?.id },
    { action: 'document.create', entityType: 'Document', ids: () => pick(docs)?.id },
    { action: 'document.version.bump', entityType: 'Document', ids: () => pick(docs)?.id },
    { action: 'user.login', entityType: 'User', ids: () => pick(users)?.id },
  ];

  const rows: Array<{
    actorId: string;
    action: string;
    entityType: string;
    entityId: string;
    diff: string | null;
    ip: string;
    userAgent: string;
    createdAt: Date;
  }> = [];

  for (let i = 0; i < 200; i++) {
    const a = pick(actions);
    const entityId = a.ids();
    if (!entityId) continue;
    rows.push({
      actorId: pick(users).id,
      action: a.action,
      entityType: a.entityType,
      entityId,
      diff: a.action.endsWith('.update') || a.action.endsWith('.bump') ? JSON.stringify({ before: { version: '1.0' }, after: { version: '1.1' } }) : null,
      ip: `10.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 250)}`,
      userAgent: pick(['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', 'Mozilla/5.0 (Windows NT 10.0; Win64)', 'Mozilla/5.0 (X11; Linux x86_64)']),
      createdAt: daysAgo(randInt(1, 220)),
    });
  }

  await prisma.activityLog.createMany({ data: rows });
  return rows.length;
}

// ============================================================================
// main()
// ============================================================================

async function main(): Promise<void> {
  const t0 = Date.now();
  console.log('[seed] wiping existing data…');
  await wipe();

  console.log('[seed] plants & sites…');
  const { plants } = await seedPlantsAndSites();
  console.log('[seed] users…');
  const users = await seedUsers();
  console.log('[seed] customers…');
  const customers = await seedCustomers();
  console.log('[seed] CSRs…');
  const csrs = await seedCsrs(customers);
  console.log('[seed] products…');
  const products = await seedProducts(customers);
  console.log('[seed] suppliers…');
  const suppliers = await seedSuppliers();
  console.log('[seed] product-supplier links…');
  const productSupplierCount = await seedProductSuppliers(products, suppliers);

  console.log('[seed] checklist templates…');
  const templates = await seedChecklistTemplates();

  console.log('[seed] audit programs…');
  const programs = await seedAuditPrograms(products, csrs, users);
  console.log('[seed] audit plans & runs…');
  const { plans, runs } = await seedAuditPlansAndRuns(programs, products, csrs, templates, users);

  console.log('[seed] findings + NCs + CAPAs…');
  const { findings, ncs } = await seedFindingsAndNcs(runs, users);

  console.log('[seed] documents…');
  const docs = await seedDocuments(products, suppliers, csrs, customers, runs);
  console.log('[seed] document chunks…');
  const chunkCount = await seedDocumentChunks(docs);

  console.log('[seed] evidence…');
  const evidenceCount = await seedEvidence(findings, ncs);

  console.log('[seed] lots…');
  const lots = await seedLots(products, suppliers);

  console.log('[seed] test results…');
  const testResultCount = await seedTestResults(lots);

  console.log('[seed] vision inspections…');
  const vision = await seedVisionInspections(lots, products, users);

  console.log('[seed] traceability graph…');
  const trace = await seedTraceability(lots, products, suppliers, runs, findings, docs);

  console.log('[seed] audit packages…');
  const packageCount = await seedAuditPackages(runs, users, docs);

  console.log('[seed] AI suggestions…');
  const aiCount = await seedAiSuggestions(findings, ncs, runs, users, docs);

  console.log('[seed] CSR gaps…');
  const csrGapCount = await seedCsrGaps(csrs, programs);

  console.log('[seed] activity log…');
  const activityCount = await seedActivityLog(users, runs, findings, ncs, plans, docs);

  const summary: Record<string, number> = {
    Plant: await prisma.plant.count(),
    Site: await prisma.site.count(),
    User: await prisma.user.count(),
    Customer: await prisma.customer.count(),
    CustomerRequirement: await prisma.customerRequirement.count(),
    Product: await prisma.product.count(),
    Supplier: await prisma.supplier.count(),
    ProductSupplier: await prisma.productSupplier.count(),
    ChecklistTemplate: await prisma.checklistTemplate.count(),
    ChecklistItem: await prisma.checklistItem.count(),
    AuditProgram: await prisma.auditProgram.count(),
    AuditPlan: await prisma.auditPlan.count(),
    AuditRun: await prisma.auditRun.count(),
    Finding: await prisma.finding.count(),
    Nonconformity: await prisma.nonconformity.count(),
    CapaAction: await prisma.capaAction.count(),
    CapaStep: await prisma.capaStep.count(),
    Document: await prisma.document.count(),
    DocumentChunk: await prisma.documentChunk.count(),
    Evidence: await prisma.evidence.count(),
    Lot: await prisma.lot.count(),
    TestResult: await prisma.testResult.count(),
    VisionInspection: await prisma.visionInspection.count(),
    VisionDefect: await prisma.visionDefect.count(),
    TraceabilityNode: await prisma.traceabilityNode.count(),
    TraceabilityEdge: await prisma.traceabilityEdge.count(),
    AuditPackage: await prisma.auditPackage.count(),
    AiSuggestion: await prisma.aiSuggestion.count(),
    CsrGap: await prisma.csrGap.count(),
    ActivityLog: await prisma.activityLog.count(),
  };

  const t1 = Date.now();
  console.log('\n[seed] COMPLETED in %d ms. Row counts:', t1 - t0);
  for (const [model, n] of Object.entries(summary)) {
    console.log(`  ${model.padEnd(24)} ${n}`);
  }
}

main()
  .catch((err) => {
    console.error('[seed] FAILED', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
