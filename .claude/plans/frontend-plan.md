The project is a clean-slate Next.js 15 scaffold with Tailwind configured (dark mode, custom VDA-themed tokens including defect A/B/C colors). There's no `src/` or `prisma/` yet. I have enough to produce the comprehensive plan. I'll note that I'm operating in read-only mode, so I'll deliver the plan inline.

---

# Frontend Plan — AI Quality & Audit Companion (VDA 6.5)

Target path for parent to write: `/Users/emidiodellapietra/tool for massimo plavsic/.claude/plans/frontend-plan.md`

## 0. Grounding & Stack Summary

- **Framework**: Next.js 15.0.3 App Router (React 18.3, experimental `serverActions` with 2MB body limit, `reactStrictMode: true`).
- **i18n**: `next-intl` 3.25 wired via `./src/i18n/request.ts` plugin; default locales `de` (primary OEM language) and `en`. All user-facing pages live under `src/app/[locale]/...`.
- **Styling**: Tailwind 3.4 in `darkMode: 'class'`. The design system is dark by default with accent (orange `hsl(24 95% 55%)`), bg scale (base/surface/elevated/sunken/hover), and **domain tokens already provisioned**: `defect.a` (red), `defect.b` (orange), `defect.c` (yellow), `status.success/warning/danger/info/neutral`. Custom spacing for `sidebar: 248px`, `sidebar-rail: 56px`, `header: 48px`. Animations exist: `fadeIn`, `slideInRight`, `shimmer`, `progressBar`, `pulseSubtle`. Font variables expected: `--font-plex-sans`, `--font-geist`, `--font-jetbrains-mono`.
- **Data layer**: Prisma + SQLite (local `./dev.db`) with server actions; Zod for validation.
- **Icons**: `lucide-react`.
- **Charts**: `recharts` for line/bar/radial; hand-rolled SVG for defect overlays and traceability graph.
- **Date**: `date-fns` (ISO `yyyy-MM-dd HH:mm` in UI, locale-aware via `format` with locale module).
- **Path alias**: `@/*` → `./src/*`.
- **Absence of current code**: the scaffold has only config files. Every path below is to be **created**. This plan dictates the canonical shape.

Assumed Prisma entities (referenced throughout — schema defined by backend agent, but the frontend's queries assume these names): `AuditProgram`, `AuditPlan`, `AuditRun`, `ChecklistItem`, `ChecklistResponse`, `Finding` (severity A|B|C), `Evidence`, `NcCapa` with `EightDStep` (D1..D8), `Document` with `DocumentChunk`, `VisionImage` with `VisionDetection`, `TimeSeriesSample`, `AnomalyRun`, `TraceabilityEdge`, `Lot`, `Supplier`, `CsrRequirement` per OEM, `RcaHypothesis`, `AuditPackage` (WORM), `User`, `Setting`, `AiInsight`. Enums: `Severity` (A|B|C), `FindingStatus`, `CapaStatus`, `EightDStage`, `RiskLevel`.

---

## 1. Full Route Map

### 1.1 Root & Locale Layouts

**`src/app/layout.tsx`** — bare HTML shell.
- Purpose: set `<html lang suppressHydrationWarning>`, preload font variables (Plex Sans, Geist, JetBrains Mono), mount `<Toaster/>` portal root and `<Dialog/>` portal root.
- Server component. No data. Wraps children in `<body className="bg-bg-base text-fg-primary antialiased font-sans">`.

**`src/app/[locale]/layout.tsx`** — locale-scoped AppShell.
- Purpose: set up `NextIntlClientProvider` with messages loaded from `src/messages/{de,en}.json`; gate with `notFound()` if unsupported locale; resolve current user via `getCurrentUser()` (mocked/seeded); pass to `<AppShell>`.
- Data: `getMessages()`, `getCurrentUser()`, `getUnreadInsightCount()`.
- Children wrapped in `<AppShell user messages unreadInsights>…</AppShell>`.

**`src/app/[locale]/(auth)/login/page.tsx`** (stub — single demo user auto-selected in seed, so this is a gate only; included for completeness).
- Server component. Uses server action `signInDemo(userId)`.

### 1.2 Dashboard — `/[locale]/dashboard`

**File**: `src/app/[locale]/dashboard/page.tsx` (server component).
- **Purpose**: landing page. Four KPI cards, upcoming audits, recent findings, CSR compliance radial, AI insights feed.
- **Parent layout**: `[locale]/layout.tsx` + local `dashboard/layout.tsx` for grid scaffolding.
- **Data (all parallel `Promise.all`)**:
  - `getDashboardKpis()` → `{ auditPrepTime:number; evidenceCoverage:number; openFindings:{a,b,c}; recurrenceRate:number }`
  - `getUpcomingAudits({take:5})` → joins `AuditRun`→`AuditPlan.product`→`Supplier`.
  - `getRecentFindings({take:8})` ordered by `detectedAt desc`.
  - `getCsrComplianceScore()` → `{ overall:number; byOem: {oem, score}[] }`.
  - `getAiInsights({take:6, unreadOnly:false})`.
- **Layout**: 12-col grid.
  - Row 1 — 4 × `<KpiCard>` spanning 3 cols each.
  - Row 2 — col-span-8 `<UpcomingAuditsPanel>`, col-span-4 `<CsrComplianceRadial>`.
  - Row 3 — col-span-6 `<RecentFindingsTable variant="compact">`, col-span-6 `<AiInsightsFeed>`.
- **Loading**: `dashboard/loading.tsx` renders 4 `<KpiCard skeleton>` + two `<SkeletonRow>` blocks.

### 1.3 Audits — `/[locale]/audits`

**File**: `src/app/[locale]/audits/page.tsx` (server component).
- **Purpose**: triptych view of Programs, Plans, Runs. Default tab `runs` via `?tab=`.
- **Data**: `getAuditPrograms()`, `getAuditPlans({ programId?: })`, `getAuditRuns({ status?, programId?, q? })`.
- **Query string**: `tab=programs|plans|runs`, `status=scheduled|in_progress|completed`, `q=`.
- **Components**: `<TabsNav>`, `<AuditsFilters>` (URL-driven), `<DataTable>` rows link to `/audits/runs/[id]`. "New Run" opens `<NewAuditRunDialog>` (client).

**File**: `src/app/[locale]/audits/runs/[id]/page.tsx` — checklist execution.
- **Purpose**: execute a run: IATF clause list + VDA 6.5 sample sections; attach evidence; rate severity; auto-save on change.
- **Data**: `getAuditRunWithChecklist(id)` → nested `run → sections[] → items[] → response?`; `getEvidenceForRun(id)`; `getAvailableCitations(id)` (documents linked to clauses).
- **Components**:
  - `<AuditRunHeader>` (server; program/plan meta, progress bar, status).
  - `<AuditChecklistPanel>` (client; controlled from URL param `?section=1.2.3`).
  - `<AuditChecklistRow>` (client; per item) with inline `<SeverityChip interactive>`, `<EvidenceCard>` dropzone, `<CitationChip>` chooser.
  - `<AuditSidebarRail>` sticky right: section nav, unanswered count, "Submit for review" CTA calling `finalizeAuditRun`.
- **Server actions** (in `src/app/[locale]/audits/runs/[id]/actions.ts`): `saveChecklistResponse`, `upsertFindingFromChecklistItem`, `attachEvidence`, `detachEvidence`, `finalizeAuditRun`.
- **Loading**: stream header first, then checklist via Suspense.

### 1.4 Findings — `/[locale]/findings`

**File**: `src/app/[locale]/findings/page.tsx` — A/B/C classification table.
- **Data**: `getFindings({ severity?, status?, supplierId?, q?, cursor?, take=50 })`. Includes counts by severity for summary.
- **Components**: summary row of 3 `<KpiCard tone="defect-a|b|c">`; `<FindingsFilters>` URL-driven; `<DataTable<Finding>>` with columns id, severity, title, supplier, product, detectedAt, status, assignee; row click → `/findings/[id]`.
- **Actions**: `exportFindingsCsv(filters)` streaming server action.

**File**: `src/app/[locale]/findings/[id]/page.tsx` — finding detail.
- **Data**: `getFindingDetail(id)` including `evidence[]`, `relatedRun`, `linkedNcCapaId`, `timeline[]` (normalized events: createdOn, reclassified, evidenceAdded, escalated).
- **Layout**: 2-col: left summary card + `<EvidenceTimeline>`; right `<FindingActionsPanel>` (Reclassify severity, Promote to 8D, Link RCA, Assign owner).
- **Actions**: `reclassifyFinding`, `promoteFindingTo8d`, `linkRcaToFinding`, `updateFindingStatus`.

### 1.5 NC & CAPA (8D) — `/[locale]/nc-capa`

**File**: `src/app/[locale]/nc-capa/page.tsx` — kanban board.
- **Purpose**: 8D workflow board grouped by stage D1..D8 + `Closed`.
- **Data**: `getAllNcCapa({ owner?, severity? })` → grouped by `currentStage`.
- **Components**: `<KanbanBoard>` (client, DnD stubbed as buttons for now — dragging sends `advance8dStage`); each column renders `<NcCard>`.
- **Actions**: `advance8dStage(id, to)`, `createNcCapaFromFinding(findingId)`.

**File**: `src/app/[locale]/nc-capa/[id]/page.tsx` — 8D detail.
- **Purpose**: D1..D8 step-wise editor with evidence, effectiveness check, and root-cause link.
- **Data**: `getNcCapaDetail(id)` → `{ meta, steps: EightDStep[], evidence[], rcaHypotheses[], linkedFinding }`.
- **Components**:
  - `<EightDStepper>` (client; current stage highlighted, keyboard nav).
  - 8 × `<Finding8dStep step={n}>` with step-specific form fields (D2 problem definition, D3 containment actions, D4 root cause — pulls from `/rca`, D5 corrective actions, D6 verify, D7 prevent, D8 closure).
  - `<EffectivenessPanel>` on D6 with a `<LineChartSpc>` showing post-fix defect rate.
- **Actions** (per step): `saveEightDStep(id, stage, payload)`, `markStageComplete`, `openCapa`, `closeCapa`.

### 1.6 Documents — `/[locale]/documents`

**File**: `src/app/[locale]/documents/page.tsx` — library + Audit Copilot.
- **Purpose**: two-pane: left doc library with filters (type, OEM, clause, revision status); right `<CopilotPanel>` chat with citations.
- **Data**: `getDocuments({ type?, oem?, q? })`; `getChatSessions(userId, take:8)`.
- **Components**:
  - `<DocumentLibraryTable>` (columns: title, type, revision, OEM, clauses, updatedAt, status chip).
  - `<CopilotPanel>` (client, streaming simulation via `ReadableStream` from server action `streamRagAnswer(question, filters)` that yields `{delta}` → renders with `<CitationChip>` inline on `[^doc-id]` tokens).
- **Actions**: `streamRagAnswer`, `saveChatSession`, `pinCitation`, `createDocumentShortcut`.

**File**: `src/app/[locale]/documents/[id]/page.tsx` — doc viewer.
- **Purpose**: render document text with clause highlights and retrieval context.
- **Data**: `getDocumentWithChunks(id)`; `getCitationsForDocument(id)` (which findings/NCs reference it).
- **Components**:
  - `<DocumentViewer>` (server-rendered markdown/prose); `<ClauseHighlighter>` overlays `<mark>` spans keyed by `?clause=1.2.3` query param; `<CitationRailing>` right-docked panel.
- **Interactions**: clicking a clause highlight copies anchor URL `?clause=X` and deep-links from Copilot citations.

### 1.7 Vision — `/[locale]/vision`

**File**: `src/app/[locale]/vision/page.tsx`.
- **Purpose**: image upload/selection + defect overlay (SVG bounding boxes), confidence.
- **Data**: `getVisionImages({ lineId?, product?, take:20 })`; `getVisionDetections(imageId)`.
- **Components**:
  - Left thumbnail `<VisionImageList>` (client, virtualized if >100).
  - Center `<VisionStage>` (client) with `<img>` base + `<DefectOverlaySvg detections>` layered absolutely. Supports zoom via CSS transform + wheel. Toggle checkboxes for defect class visibility.
  - Right `<DefectPanel>` lists detections with confidence bar; "Promote to Finding" button creates `Finding severity=A|B|C` via `createFindingFromDetection(detectionId, severity)`.
- **Actions**: `uploadVisionImage(formData)`, `runDetection(imageId)` (simulated; writes 3–8 mock detections), `createFindingFromDetection`.

### 1.8 Anomaly — `/[locale]/anomaly`

**File**: `src/app/[locale]/anomaly/page.tsx`.
- **Purpose**: time-series charts with SPC control limits, anomaly markers; "Run detection" button.
- **Data**: `getSeriesList()`; `getSeriesSamples(id, range)`; `getAnomalyRuns(id)`.
- **Components**:
  - `<SeriesSelector>` (URL-driven `?series=<id>&range=7d|30d|90d`).
  - `<LineChartSpc>` (client, recharts) showing value, UCL, LCL, mean; anomaly dots highlighted; hover tooltip reveals sample metadata.
  - `<RunAnomalyDetectionButton>` (client; calls `runAnomalyDetection(seriesId)`, shows progress toast with `<ProgressBar indeterminate>`).
  - `<AnomalyListPanel>` shows last N flagged samples, link to lot/finding.
- **Actions**: `runAnomalyDetection`, `markFalsePositive(sampleId)`, `createFindingFromSample(sampleId, severity)`.

### 1.9 Traceability — `/[locale]/traceability`

**File**: `src/app/[locale]/traceability/page.tsx`.
- **Purpose**: interactive SVG graph: lot → supplier → tests → findings.
- **Data**: `getTraceabilityGraph({ rootType: 'lot'|'supplier'|'finding', rootId, depth:2 })` → `{ nodes:{id,type,label,meta}[], edges:{from,to,kind}[] }`.
- **Components**:
  - Top `<TraceabilitySearch>` (URL-driven `?root=lot:ABC123`).
  - Main `<TraceabilityGraph>` (client; custom force-directed layout computed server-side to keep component deterministic; pan/zoom client-side).
  - Right `<NodeDetailDrawer>` showing selected node's fields and links to deep pages.
- **Actions**: `expandNode(nodeId)`.

### 1.10 Suppliers — `/[locale]/suppliers`

**File**: `src/app/[locale]/suppliers/page.tsx`.
- **Purpose**: list suppliers with TISAX level, risk score, conformance rate.
- **Data**: `getSuppliers({ q?, risk?, tisax? })`; joins aggregated finding counts last 90d.
- **Components**: `<DataTable>` columns: name, site, TISAX level chip, risk score gauge (inline SVG arc), conformance (%), findings last 90d (A/B/C badges), last audit. Row click → `/suppliers/[id]` (stub page showing details, out of scope for this plan but routed).

### 1.11 CSR — `/[locale]/csr`

**File**: `src/app/[locale]/csr/page.tsx`.
- **Purpose**: CSR matrix per OEM + gap analysis.
- **Data**: `getCsrMatrix({ oem? })`; `getCsrGapAnalysis({ oem? })`.
- **Components**:
  - `<CsrOemTabs>` (VW, BMW, Stellantis, Mercedes — URL-driven).
  - `<CsrMatrixTable>` rows = CSR requirement, cols = product families, cells = compliance status chip (met / partial / missing / unknown).
  - `<CsrGapRow>` repeated list: requirement, missing evidence, "Generate evidence request" action.
- **Actions**: `runCsrGapAnalysis(oem)`, `createEvidenceRequest(csrId)`.

### 1.12 RCA — `/[locale]/rca`

**File**: `src/app/[locale]/rca/page.tsx`.
- **Purpose**: root-cause assistant. Select a finding, get ranked hypotheses with evidence.
- **Data**: `getRecentFindingsForRca({take:50})`; if `?findingId=`, `getRcaHypothesesForFinding(findingId)`.
- **Components**:
  - Left `<FindingPicker>` (URL-driven selector with search).
  - Center `<HypothesisList>` — each `<AiSuggestionCard>` shows hypothesis title, ranked score bar, supporting evidence list (`<CitationChip>` per), counter-evidence collapsible.
  - Right `<EvidencePack>` pinned citations, "Adopt as D4 root cause" → server action `adoptHypothesis(findingId, hypothesisId)` promoting to NC/CAPA D4.
- **Actions**: `runRcaAnalysis(findingId)`, `adoptHypothesis`, `dismissHypothesis(hypothesisId, reason)`.

### 1.13 Reports — `/[locale]/reports`

**File**: `src/app/[locale]/reports/page.tsx`.
- **Purpose**: Audit Package Export flow.
- **Data**: `getExportableAuditRuns({status: 'completed'})`; `getRecentAuditPackages()`.
- **Components**:
  - Step 1 `<SelectRunPanel>`.
  - Step 2 `<PackageContentsPreview>` (docs, findings, 8D, traceability) — checkable tree.
  - Step 3 `<WormSeal>` (client) — sealing animation: concentric rings + hash string materialization + signature "chk-sum" appear; uses `animate-pulseSubtle` and a staged reveal on 2s delay driving `requestAnimationFrame`.
  - Step 4 `<DownloadCta>` triggers `finalizePackage(runId, contents)` server action returning a signed URL.
- **Actions**: `stageAuditPackage`, `finalizePackage`, `downloadPackage`.

### 1.14 Settings — `/[locale]/settings`

**File**: `src/app/[locale]/settings/page.tsx`.
- **Purpose**: profile form, locale switch (de/en), appearance (dark default — only dark implemented, but form present), notification toggles.
- **Data**: `getCurrentUser()`, `getUserSettings(userId)`.
- **Components**: `<SettingsNav>` tabs `profile|locale|appearance|notifications`; `<ProfileForm>`, `<LocalePreferenceForm>` (dispatches navigation to `/{locale}/…`), `<AppearanceForm>`, `<NotificationsForm>`.
- **Actions**: `updateUserProfile`, `setPreferredLocale` (cookie + redirect), `updateAppearance`, `updateNotifications`.

### 1.15 API Routes (`/api`)

Kept minimal because server actions cover mutations; API routes only for (a) streaming large downloads, (b) file upload presign, (c) webhook stubs.

- `src/app/api/packages/[id]/download/route.ts` — `GET` streams signed ZIP (mocked from disk).
- `src/app/api/vision/upload/route.ts` — `POST` multipart handler (fallback if server action body > 2MB).
- `src/app/api/insights/stream/route.ts` — `GET` Server-Sent Events of new `AiInsight` rows (polls DB every 2s in demo mode).
- `src/app/api/health/route.ts` — liveness probe.

### 1.16 Error & Not-Found Boundaries

Each route segment has:
- `error.tsx` (client) — `<ErrorState>` with reset button.
- `not-found.tsx` — `<EmptyState variant="not-found">` with back-link.
- Top-level `[locale]/loading.tsx` — minimal skeleton body.

---

## 2. Component Architecture (under `src/components/`)

Each component below lists its path, purpose, client/server stance, **exact prop shape**, and notable internals.

### 2.1 Layout

**`src/components/layout/AppShell.tsx`** (server).
```ts
interface AppShellProps {
  user: { id:string; name:string; role:'qa_manager'|'auditor'|'supplier_quality'; avatarUrl?:string };
  unreadInsights: number;
  locale: 'de'|'en';
  children: React.ReactNode;
}
```
Grid `grid-cols-app` or `grid-cols-app-rail` depending on cookie `sidebarCollapsed`. Renders `<Sidebar>`, `<Header>`, `<main>` with `pb-footbar`.

**`src/components/layout/Sidebar.tsx`** (client — needs collapse state + active route detection).
```ts
interface SidebarProps {
  groups: SidebarGroup[];
  collapsed: boolean;
  currentPath: string;
  locale: string;
}
interface SidebarGroup { label:string; items: {href:string; icon:IconName; label:string; badge?:number}[]; }
```
Uses `usePathname()`, `clsx`, `tailwind-merge`. Width transitions `w-sidebar`/`w-sidebar-rail` with `transition-[width] duration-cmd ease-cmd`.

**`src/components/layout/Header.tsx`** (client).
```ts
interface HeaderProps { breadcrumbs: BreadcrumbSegment[]; user: User; unreadInsights: number; }
```
Houses `<Breadcrumbs>`, `<SearchPalette trigger>`, notifications bell (opens `<Drawer>` of insights), `<UserMenu>`, `<LocaleSwitcher>`.

**`src/components/layout/Breadcrumbs.tsx`** (server by default, client when items built from URL).
```ts
interface BreadcrumbSegment { label:string; href?:string; }
```

**`src/components/layout/LocaleSwitcher.tsx`** (client).
```ts
interface LocaleSwitcherProps { current:'de'|'en'; }
```
Calls `setPreferredLocale` then `router.replace(currentPath.replace(/^\/(de|en)/, `/${next}`))`.

**`src/components/layout/UserMenu.tsx`** (client) — dropdown; routes to `/settings`.

**`src/components/layout/SearchPalette.tsx`** (client) — Cmd+K portal.
```ts
interface SearchPaletteProps { /* no props; uses global shortcut */ }
```
Listens to `Cmd/Ctrl+K` on `window`. On open, fetches `/api/search?q=` via server action `globalSearch`. Results grouped: Audits, Findings, Documents, Suppliers, CSR, NC/CAPA. Arrow keys + Enter navigate.

### 2.2 Data Display

**`src/components/data/DataTable.tsx`** (client — sort, selection, cursor pagination but all URL-synced).
```ts
interface DataTableProps<T extends {id:string}> {
  columns: Array<{
    key: string;
    header: React.ReactNode;
    cell: (row:T) => React.ReactNode;
    sortable?: boolean;
    width?: number|string;
    align?: 'left'|'right'|'center';
  }>;
  rows: T[];
  emptyState?: React.ReactNode;
  onRowClick?: (row:T) => void;
  rowHref?: (row:T) => string;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids:string[]) => void;
  stickyHeader?: boolean;
  density?: 'compact'|'comfortable';
  skeletonRows?: number;
  loading?: boolean;
}
```
Renders `<table className="w-full border-collapse font-mono text-sm">` with sticky header `bg-bg-surface` and zebra `hover:bg-bg-hover`. Keyboard: `ArrowUp/Down` move focus, `Enter` triggers row action.

**`src/components/data/KpiCard.tsx`** (server-safe).
```ts
interface KpiCardProps {
  label: string;
  value: string|number;
  unit?: string;
  delta?: { value:number; direction:'up'|'down'|'flat'; period:string };
  spark?: number[]; // renders tiny <DistributionSpark>
  tone?: 'neutral'|'accent'|'success'|'danger'|'defect-a'|'defect-b'|'defect-c';
  skeleton?: boolean;
}
```
Uses `bg-bg-elevated border border-border rounded-lg p-4`. Delta arrows colored via `status.success/danger`.

**`src/components/data/SeverityChip.tsx`** (server-safe).
```ts
interface SeverityChipProps {
  severity: 'A'|'B'|'C';
  interactive?: boolean;
  onChange?: (next:'A'|'B'|'C') => void;
  size?: 'xs'|'sm'|'md';
}
```
Colour map: A→`bg-defect-a`, B→`bg-defect-b`, C→`bg-defect-c`, text color computed for contrast. Interactive mode cycles on click + fires server action.

**`src/components/data/StatusBadge.tsx`** (server-safe).
```ts
interface StatusBadgeProps { label:string; tone:'neutral'|'info'|'success'|'warning'|'danger'; dot?:boolean; }
```

**`src/components/data/EmptyState.tsx`**.
```ts
interface EmptyStateProps { title:string; description?:string; icon?:IconName; action?:React.ReactNode; variant?:'empty'|'error'|'not-found'; }
```

**`src/components/data/SkeletonRow.tsx`** — shimmer bg using `animate-shimmer bg-gradient-to-r from-bg-surface via-bg-hover to-bg-surface bg-[length:200%_100%]`.

### 2.3 Forms

All forms are **progressive-enhancement capable**: each `<form action={serverAction}>` posts without JS; controlled inputs only to drive inline validation (`zod` client-side mirror of server schema).

**`src/components/forms/Input.tsx`** (`<input>` wrapper).
```ts
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { label?:string; hint?:string; error?:string; leadingIcon?:IconName; trailingSlot?:React.ReactNode; }
```

**`src/components/forms/Select.tsx`** (native `<select>` for SSR; optional `searchable` variant uses headless custom popover).

**`src/components/forms/Textarea.tsx`**, **`Checkbox.tsx`** analogous.

**`src/components/forms/DatePicker.tsx`** (client) — wraps `date-fns`, HTML `<input type="date">` baseline + custom calendar popover for rich mode. Props: `{value, onChange, min, max, locale}`.

**`src/components/forms/FormField.tsx`** — layout wrapper with label/hint/error slots.

**`src/components/forms/FormActions.tsx`** — sticky footer with primary/secondary buttons, uses `useFormStatus()` for pending state.

**`src/components/forms/FileDrop.tsx`** (client) — drag-and-drop zone.
```ts
interface FileDropProps {
  accept?: string;
  maxSizeBytes?: number;
  maxFiles?: number;
  onFiles: (files: File[]) => void;
  action?: (formData: FormData) => Promise<{ id:string }>; // enables direct server action upload
  preview?: 'image'|'doc'|'none';
}
```

### 2.4 Charts

**`src/components/charts/LineChartSpc.tsx`** (client, recharts).
```ts
interface LineChartSpcProps {
  data: { t:string|number; value:number; anomaly?:boolean; lot?:string }[];
  ucl: number; lcl: number; mean: number;
  height?: number;
  onPointClick?: (d) => void;
  highlightIds?: string[];
}
```
Renders `<LineChart>`: base line `stroke: hsl(200 80% 55%)`, UCL/LCL dashed `stroke: hsl(0 75% 55%)`, mean dashed `stroke: hsl(220 8% 55%)`; anomaly dots as `<ReferenceDot>` `fill: defect.a`.

**`src/components/charts/BarChartFindings.tsx`** (client, recharts) — stacked A/B/C bars over time; props `{ bins:{period:string; a:number; b:number; c:number}[] }`.

**`src/components/charts/RadialKpi.tsx`** (client, recharts `RadialBarChart`) — for CSR compliance; props `{ value:number; max:100; label:string; tone?:'success'|'warning'|'danger' }`.

**`src/components/charts/DistributionSpark.tsx`** (server-safe SVG micro chart, no recharts dep).
```ts
interface DistributionSparkProps { values:number[]; height?:number; width?:number; stroke?:string; fill?:string; }
```

### 2.5 Domain

**`src/components/domain/AuditChecklistRow.tsx`** (client).
```ts
interface AuditChecklistRowProps {
  item: { id:string; clause:string; text:string; requirement:string };
  response?: { id:string; rating:'conforms'|'partial'|'nonconforming'|'na'; note?:string; evidenceIds:string[] };
  suggestedCitations: { documentId:string; snippet:string; clause:string }[];
  onSave: (payload) => Promise<void>;
}
```
Rating is a radio group rendered as 4 colored chips. `note` textarea debounced 600ms autosaves. Evidence button opens `<FileDrop>` in a side panel. Citations rail right-docked.

**`src/components/domain/Finding8dStep.tsx`** (client).
```ts
interface Finding8dStepProps {
  stage: 1|2|3|4|5|6|7|8;
  data: EightDStepData;
  readOnly?: boolean;
  onSave: (payload) => Promise<void>;
  onComplete: () => Promise<void>;
}
```
Internal `switch(stage)` picks field template per step (D2 → problem-def, D3 → containment, D4 → root-cause — fetches from RCA, D5 → permanent fix, D6 → effectiveness — embeds `<LineChartSpc>`, D7 → prevention, D8 → closure).

**`src/components/domain/EvidenceCard.tsx`** (server-safe).
```ts
interface EvidenceCardProps {
  evidence: { id:string; kind:'image'|'doc'|'signal'|'note'; title:string; capturedAt:string; byUser:string; thumbnailUrl?:string; hash:string };
  onOpen?: () => void;
  onDetach?: () => void;
  density?: 'compact'|'default';
}
```

**`src/components/domain/CitationChip.tsx`** (client — hover popover).
```ts
interface CitationChipProps {
  citation: { documentId:string; title:string; clause:string; snippet:string; page?:number };
  inline?: boolean; // inline text anchor in RAG output
  onPin?: () => void;
}
```
Hover expands `<Popover>` with 3-line snippet + "Open source" → `/documents/[id]?clause=`.

**`src/components/domain/DefectOverlaySvg.tsx`** (client).
```ts
interface DefectOverlaySvgProps {
  imageWidth:number; imageHeight:number;
  detections: { id:string; bbox:[number,number,number,number]; label:string; confidence:number; classKey:'scratch'|'dent'|'missing_label'|'contamination'|'other' }[];
  visibleClasses: Set<string>;
  hoveredId?: string;
  onHover?: (id?:string) => void;
  onSelect?: (id:string) => void;
  strokeByConfidence?: boolean; // stroke width scales with confidence
}
```
SVG `viewBox="0 0 ${imageWidth} ${imageHeight}"` absolutely positioned over the `<img>`. Bounding boxes with `rx=2`, class-colored strokes, label pill anchored top-left of box; confidence bar below label.

**`src/components/domain/TraceabilityGraph.tsx`** (client).
```ts
interface TraceabilityGraphProps {
  nodes: { id:string; type:'lot'|'supplier'|'test'|'finding'|'document'; label:string; x:number; y:number; meta:Record<string,unknown> }[];
  edges: { from:string; to:string; kind:'contains'|'tested_by'|'produced_findings'|'references' }[];
  selectedId?: string;
  onSelect: (id:string) => void;
  onExpand: (id:string) => void;
}
```
Renders SVG, pan via mouse drag (`transform: translate(...)`); zoom via wheel; nodes are rounded rects colored by type; edges as bezier paths labeled by kind. Keyboard: Tab through nodes; Space expands.

**`src/components/domain/WormSeal.tsx`** (client).
```ts
interface WormSealProps {
  state: 'idle'|'sealing'|'sealed';
  hash?: string; // 64-char
  signer?: string;
  createdAt?: string;
  onSeal?: () => Promise<void>;
}
```
3-state visual:
- `idle`: greyscale ring + "Seal package" primary button.
- `sealing`: concentric rings animate via `animate-pulseSubtle`, hash characters cascade via staggered `animate-fadeIn` with 40ms delay each.
- `sealed`: accent ring, full hash in `font-mono text-xs`, signer + timestamp, checkmark icon.

**`src/components/domain/CsrGapRow.tsx`** (server-safe) — row per missing CSR evidence.
```ts
interface CsrGapRowProps {
  requirement: { id:string; oem:string; clause:string; title:string };
  status: 'met'|'partial'|'missing'|'unknown';
  missing: string[]; // list of missing evidence types
  lastChecked: string;
  onRequestEvidence?: () => void;
}
```

### 2.6 AI UX

**`src/components/ai/CopilotPanel.tsx`** (client).
```ts
interface CopilotPanelProps {
  sessionId?: string;
  filterContext?: { docIds?:string[]; oem?:string };
  placeholder?: string;
  streamAction: (question:string, filterContext) => ReadableStream<{delta?:string; citationId?:string}>;
  onPinCitation?: (c) => void;
}
```
Manages `messages: {id; role:'user'|'assistant'; contentChunks:(TextChunk|CitationChunk)[]}[]`. Uses `useTransition()` + `ReadableStream` consumption via `for await (const chunk of stream)`. Citation tokens in stream rendered as `<CitationChip inline>`.

**`src/components/ai/AiSuggestionCard.tsx`** (server-safe).
```ts
interface AiSuggestionCardProps {
  title: string;
  score: number; // 0..1
  explanation: string;
  evidence: { documentId?:string; findingId?:string; snippet:string }[];
  counterEvidence?: { documentId?:string; snippet:string }[];
  actions?: { label:string; action:() => Promise<void>; tone?:'primary'|'secondary'|'danger' }[];
  status?: 'suggested'|'adopted'|'dismissed';
}
```
Expandable counter-evidence via `<Disclosure>`. Score rendered as horizontal `<progress>` styled with accent.

### 2.7 Feedback

**`src/components/feedback/Toast.tsx`** (client; context + portal).
```ts
interface ToastMessage { id:string; title:string; description?:string; tone:'success'|'error'|'info'|'warning'; duration?:number; actions?:{label:string; onClick:()=>void}[]; }
```
Hook: `useToast()`. Toasts positioned bottom-right, stacked, `animate-slideInRight`.

**`src/components/feedback/Dialog.tsx`** (client; uses native `<dialog>` + fallback).
```ts
interface DialogProps { open:boolean; onOpenChange:(v:boolean)=>void; title:string; description?:string; size?:'sm'|'md'|'lg'|'xl'; children:React.ReactNode; footer?:React.ReactNode; }
```
Focus trap, Esc closes, returns focus to trigger.

**`src/components/feedback/Drawer.tsx`** (client) — right-docked sheet, analogous API, width `md|lg|xl`.

**`src/components/feedback/ConfirmationDialog.tsx`** — wrapper for destructive confirms with typed-name confirmation variant `{ requireTypedText?:string }`.

**`src/components/feedback/ProgressBar.tsx`** — `{ value?:number; indeterminate?:boolean; label?:string }`; indeterminate uses `animate-progressBar`.

### 2.8 Primitives

**`src/components/ui/Button.tsx`** — variants `primary|secondary|ghost|danger|subtle`, sizes `xs|sm|md|lg`, `isLoading` (spinner + disabled), `leftIcon/rightIcon`.

**`src/components/ui/Icon.tsx`** — wrapper over lucide to normalize `size`.

**`src/components/ui/Tabs.tsx`** — URL-driven tabs (param name configurable).

**`src/components/ui/Tooltip.tsx`** (client) — minimal.

**`src/components/ui/Popover.tsx`** (client).

**`src/components/ui/Disclosure.tsx`** (client) — accordion row.

**`src/components/ui/KeyboardShortcut.tsx`** — visual keycap.

---

## 3. State Management Strategy

### 3.1 Principle Ladder

1. **Server Components by default** — every `page.tsx` and most `layout.tsx` are server; all data-fetching lives there and in `src/server/db/*.ts` query modules (functions accept `userId` + filter objects).
2. **URL state for everything filterable** — tab selection, table filters, pagination cursor, selected row in split views, `?section`, `?clause`, `?root`, `?findingId`, `?tab`, `?status`, `?q`. A shared `useUrlState(name)` client hook wraps `useSearchParams + useRouter().replace` with scroll preservation.
3. **Server Actions for mutations** — each page segment owns an `actions.ts` file with `"use server"` at top. Actions return `{ ok:true; data } | { ok:false; error: {code,message,fields?} }`. Optimistic UI via `useOptimistic` in specific places (listed below). All actions call `revalidatePath` or `revalidateTag` on the right scope.
4. **Local component state** — forms only, controlled dialogs, hover/select ephemerality, zoom/pan transforms.
5. **No global client store** (no Zustand/Redux). Cross-component state flows via URL + context-only pockets (Toast, Dialog, SidebarCollapsed cookie).

### 3.2 Exhaustive Client Component List (`"use client"`)

Only these need to be client components — everything else is server.

| Component | Reason |
|---|---|
| `AppShell` *sometimes client fragment* | sidebar collapse state reads cookie server-side; the cookie is flipped by an inline client `<SidebarCollapseToggle>`. |
| `Sidebar` | needs `usePathname` for active highlighting + collapse animation. |
| `Header` | hosts interactive menus + search palette trigger. |
| `Breadcrumbs` (when generated from URL) | uses `usePathname`. |
| `LocaleSwitcher` | router navigation after server action. |
| `UserMenu` | popover state. |
| `SearchPalette` | Cmd+K listener, async fetch. |
| `DataTable` | sort state (URL synced), keyboard nav, selection. |
| `CopilotPanel` | stream consumption, message list state. |
| `AiSuggestionCard` → uses `<Disclosure>` which is client | only internals client; card shell server. |
| `DefectOverlaySvg` | hover/select state + wheel zoom on parent stage. |
| `TraceabilityGraph` | pan/zoom/selection. |
| `LineChartSpc`, `BarChartFindings`, `RadialKpi` | recharts requires client. |
| `DatePicker` | custom popover calendar. |
| `FileDrop` | drag-and-drop events. |
| `Toast`, `Dialog`, `Drawer`, `ConfirmationDialog` | portals + focus. |
| `ProgressBar` | only if `indeterminate` driven by CSS animation — safe as server component actually; but runtime progress driven by `useTransition` needs client. |
| `Tabs`, `Tooltip`, `Popover`, `Disclosure` | interaction primitives. |
| `KanbanBoard` (NC/CAPA) | DnD (keyboard-accessible). |
| `AuditChecklistPanel`, `AuditChecklistRow`, `EightDStepper`, `Finding8dStep` | autosave + form state. |
| `RunAnomalyDetectionButton`, `WormSeal` (when animating) | transitions. |
| `CitationChip` hover popover | popover state. |
| `VisionStage`, `VisionImageList` | zoom/selection. |
| `NodeDetailDrawer` | open state. |
| `SettingsNav` | tab param sync. |

Everything else (pages, KpiCard, EmptyState, SeverityChip static, StatusBadge, CsrGapRow static, EvidenceCard, AuditRunHeader, UpcomingAuditsPanel, etc.) is server-rendered.

### 3.3 Optimistic UI Spots

- `saveChecklistResponse` — `useOptimistic` on the row rating so severity feedback is instant.
- `advance8dStage` (kanban DnD) — card moves immediately.
- `markFalsePositive` on anomaly sample — dot de-emphasizes immediately.
- `attachEvidence` — thumbnail appears immediately with `pending` shimmer.
- `reclassifyFinding` — severity chip updates instantly.

### 3.4 Caching & Revalidation

- Each query function is wrapped via `unstable_cache(fn, [key], { tags:[…] })`.
- Cache tags: `dashboard:kpis`, `findings:list:${severity ?? 'all'}`, `audits:run:${id}`, `document:${id}`, `nc:${id}`, `supplier:list`, `csr:matrix:${oem}`, `vision:image:${id}`, `series:${id}`, `graph:root:${kind}:${id}`.
- Server actions call `revalidateTag` scoped (e.g., `saveEightDStep` → `revalidateTag('nc:${id}')`).
- For dashboard freshness, `getAiInsights` revalidates every 30s via `export const revalidate = 30`.

---

## 4. Navigation Structure

**Sidebar groups** (from `src/lib/nav-config.ts`, consumed by `<Sidebar>`):

```ts
export const NAV: SidebarGroup[] = [
  {
    label: 'navigation.audit_workspace', // next-intl key
    items: [
      { href:'/dashboard', icon:'layout-dashboard', label:'navigation.dashboard' },
      { href:'/audits',     icon:'clipboard-check', label:'navigation.audits' },
      { href:'/findings',   icon:'alert-triangle',  label:'navigation.findings' },
      { href:'/nc-capa',    icon:'git-branch-plus', label:'navigation.nc_capa' },
    ],
  },
  {
    label: 'navigation.evidence_intelligence',
    items: [
      { href:'/documents',    icon:'file-text',   label:'navigation.documents' },
      { href:'/vision',       icon:'scan-eye',    label:'navigation.vision' },
      { href:'/anomaly',      icon:'activity',    label:'navigation.anomaly' },
      { href:'/traceability', icon:'network',     label:'navigation.traceability' },
      { href:'/rca',          icon:'search-code', label:'navigation.rca' },
    ],
  },
  {
    label: 'navigation.compliance',
    items: [
      { href:'/csr',       icon:'shield-check', label:'navigation.csr' },
      { href:'/suppliers', icon:'factory',      label:'navigation.suppliers' },
      { href:'/reports',   icon:'archive',      label:'navigation.reports' },
    ],
  },
];
export const NAV_BOTTOM: SidebarItem[] = [
  { href:'/settings', icon:'settings', label:'navigation.settings' },
];
```

Groups are labeled with a `.text-fg-muted uppercase tracking-wide text-2xs` section header, items are `h-8` rows with `16px` icon, badge dots for active/findings-with-unread on Findings/NC rows.

Active detection: `currentPath.startsWith('/' + locale + href)`. Hover `bg-bg-hover`, active `bg-bg-elevated border-l-2 border-accent`.

---

## 5. Data Flow Per Page (Prisma + Server Actions)

All query functions live in `src/server/db/` (one module per entity) and are called from server components. All server actions live in a page's adjacent `actions.ts`. Mutations always `revalidateTag` or `revalidatePath`.

### Dashboard
- Reads: `kpi.getDashboardKpis`, `audits.getUpcoming`, `findings.getRecent`, `csr.getComplianceScore`, `insights.getRecent`.
- Actions: `insights.markRead(id)` (dot in feed).

### Audits list
- Reads: `programs.list`, `plans.list({programId})`, `runs.list({status,programId,q,cursor})`.
- Actions: `audits.createRun({planId, scheduledFor, auditorIds, scope})`, `audits.duplicateRun(id)`, `audits.cancelRun(id)`.

### Audits run detail
- Reads: `runs.getWithChecklist(id)`, `evidence.listForRun(id)`, `documents.searchForClauses(clauses)`.
- Actions (in `src/app/[locale]/audits/runs/[id]/actions.ts`):
  - `saveChecklistResponse({ itemId, rating, note })` — writes `ChecklistResponse`, triggers `revalidateTag('audits:run:' + runId)`. Zod-validates rating in `'conforms'|'partial'|'nonconforming'|'na'`.
  - `attachEvidence(FormData)` — accepts file (up to 2MB via server action) or external doc ref; writes `Evidence` + join.
  - `detachEvidence({ evidenceId, itemId })`.
  - `upsertFindingFromChecklistItem({ itemId, severity, title, description })` — creates `Finding` linked to run.
  - `finalizeAuditRun(runId)` — sets run status `completed`, creates `AuditPackage` draft, `revalidateTag('audits:run:' + runId)` + `dashboard:kpis`.

### Findings list
- Reads: `findings.list({ severity, status, supplierId, q, cursor })`, `findings.summary()`.
- Actions: `findings.exportCsv(filters)`, `findings.bulkAssign(ids, userId)`.

### Finding detail
- Reads: `findings.getDetail(id)`, `events.getForFinding(id)`.
- Actions: `findings.reclassify(id, severity, reason)`, `findings.linkRca(id, hypothesisId)`, `findings.promoteToNcCapa(id)`, `findings.updateStatus(id, status)`.

### NC & CAPA board
- Reads: `ncCapa.listGroupedByStage({owner?, severity?})`.
- Actions: `ncCapa.advanceStage(id, stageTo)`, `ncCapa.createFromFinding(findingId)`.

### NC/CAPA detail
- Reads: `ncCapa.getDetail(id)`, `evidence.listForNc(id)`, `rca.listForFinding(linkedFindingId)`.
- Actions: `ncCapa.saveStep(id, stage, payload)`, `ncCapa.completeStage(id, stage)`, `ncCapa.close(id, summary)`, `ncCapa.reopen(id, reason)`.

### Documents
- Reads: `documents.list({type, oem, q})`, `chat.getSessions(userId, take)`.
- Actions: `chat.streamRagAnswer(sessionId, question, filters)` — returns `ReadableStream<Uint8Array>` with JSON-line chunks; server simulates retrieval over `DocumentChunk` with cosine-sim mock (stored precomputed in seed). `chat.pinCitation(sessionId, citation)`. `documents.upload(FormData)` (goes through `/api/documents/upload` when >2MB).

### Document detail
- Reads: `documents.getWithChunks(id)`, `documents.getBacklinks(id)`.
- Actions: `documents.updateClauseMap(id, map)` (admin).

### Vision
- Reads: `vision.listImages(filters)`, `vision.getDetections(imageId)`.
- Actions: `vision.upload(FormData)`, `vision.runDetection(imageId)`, `vision.createFindingFromDetection(detectionId, severity)`, `vision.toggleDetectionReviewed(id)`.

### Anomaly
- Reads: `timeseries.listSeries()`, `timeseries.getSamples(id, range)`, `anomaly.getRuns(id)`.
- Actions: `anomaly.runDetection(seriesId, method:'iforest'|'autoencoder'|'spc_rules')`, `anomaly.markFalsePositive(sampleId)`, `anomaly.createFinding(sampleId, severity)`.

### Traceability
- Reads: `trace.getGraph({rootType, rootId, depth})` — precomputes layout positions server-side (Fruchterman-Reingold or simple radial) so client stays cheap.
- Actions: `trace.expandNode(nodeId)` — returns delta graph.

### Suppliers
- Reads: `suppliers.list({q, risk, tisax})` joined with 90d finding aggregates.
- Actions: `suppliers.requestEvidence(id, csrIds[])`.

### CSR
- Reads: `csr.getMatrix(oem)`, `csr.getGapAnalysis(oem)`.
- Actions: `csr.runGapAnalysis(oem)` — populates derived `CsrGap` rows; `csr.createEvidenceRequest(csrId)`.

### RCA
- Reads: `findings.recentForRca(take)`, `rca.listForFinding(findingId)`.
- Actions: `rca.run(findingId)` — seeds hypotheses based on seeded templates; `rca.adoptHypothesis(findingId, hypothesisId)` — creates NC/CAPA D4 content; `rca.dismissHypothesis(id, reason)`.

### Reports
- Reads: `audits.exportableRuns()`, `packages.recent()`.
- Actions: `packages.stage(runId, contents)` → `AuditPackage draft`; `packages.finalize(packageId)` — computes SHA-256, sets `sealedAt/sealedHash/signer`, generates ZIP path under `/tmp/packages/${id}.zip` (demo); `packages.downloadUrl(id)` (signed token query param).

### Settings
- Reads: `users.get(userId)`, `users.getSettings(userId)`.
- Actions: `users.updateProfile(payload)`, `users.setPreferredLocale(locale)`, `users.updateAppearance(payload)`, `users.updateNotifications(payload)`.

---

## 6. Interactive Behaviours (Distinctive Flows)

### 6.1 Audit Checklist Autosave
- `onChange` (rating or note) → debounce 600ms → `saveChecklistResponse`.
- Optimistic: set `pending: true`, show `<ProgressBar size="xs">` above row.
- On success: green tick `fade-in 200ms`.
- On failure: `<Toast tone="error">` with retry button.
- Unanswered counter sticky in right rail updates via `useOptimistic`.

### 6.2 SPC Anomaly Detection Trigger
- Click `<RunAnomalyDetectionButton>`. Button enters `isLoading`; `<ProgressBar indeterminate>` appears above chart.
- Server action `runAnomalyDetection(seriesId)` simulates 1.2–2.0s work by `await new Promise(r => setTimeout(r, random(1200,2000)))`, inserts `AnomalyRun` rows, flags samples.
- On stream return (can be streamed from action or finalized), chart re-renders with new `anomaly:true` dots; each dot has `className="animate-pulseSubtle" fill="hsl(var(--defect-a))" r=5` for 3s then settles.
- Toast: `"Detection complete: 4 anomalies (2 high, 2 medium)"`.

### 6.3 Defect Overlay Drawing
- Click thumbnail → selects image → `VisionStage` renders `<img src>` + `<DefectOverlaySvg>`.
- Hover detection box → box opacity lifts to full + tooltip with `label, confidence%, bbox`.
- Shift+click a bbox → multi-select; `Promote to Finding` in `<DefectPanel>` becomes enabled.
- Scroll wheel on stage → CSS `transform: scale(z)` on a wrapper; z clamped `[1, 6]`. `Cmd+0` resets.
- `A`, `B`, `C` keyboard on a selected bbox assigns severity and opens `<ConfirmationDialog>` summarizing promote action.
- "Run detection" button simulates inference: 800ms timer, detections appear one-by-one with `animate-fadeIn` 150ms staggered via index.

### 6.4 RAG Streaming Simulation (Audit Copilot)
- User submits question in `<CopilotPanel>`.
- Client calls `streamRagAnswer` server action which returns `ReadableStream`.
- Server generator: yields `{phase:'retrieving', hits:['doc-12','doc-3']}` immediately; then iterates tokens of a pre-computed answer from seed (split by whitespace) yielding `{delta:' token'}` every `30–60ms`; interleaves `{citation:{documentId,clause,snippet}}` at citation markers.
- Panel renders:
  - "Retrieving evidence..." with 2 citation chips placeholder shimmering.
  - Tokens accumulate into assistant bubble; at a citation marker, inserts `<CitationChip inline>`; hovering reveals snippet.
  - Bottom "Sources" section lists pinned citations with page links.
- Cancel button aborts the controller → writes `session.cancelled=true`.

### 6.5 8D Step Save
- `<Finding8dStep>` form renders fields for stage. `Save draft` → `saveStep` with `status='draft'`; `Mark step complete` → `completeStage`.
- Effect: `EightDStepper` advances active stage with `animate-slideInRight`; progress bar `width: ${(stage/8)*100}%` transitions `duration-cmd ease-cmd`.
- D4 step includes `Import from RCA` button that opens `<Drawer>` with `<AiSuggestionCard>` list → choose → fills root-cause field.
- D6 renders `<LineChartSpc>` of post-fix defect rate to visualize effectiveness; threshold line derived from pre-fix mean.

### 6.6 Audit Package Export (Signing Animation)
- Step 1: user selects completed run from `<SelectRunPanel>`.
- Step 2: `<PackageContentsPreview>` fetches bundle breakdown (docs, findings, 8D, traceability snapshot); checkboxes default all-on.
- Step 3: user clicks `Seal package` → `<WormSeal>` transitions `idle → sealing`:
  - Concentric rings fade in (ring 1 accent, ring 2 accent-muted, ring 3 accent-faint), each with 200ms stagger, then `animate-pulseSubtle`.
  - Centered SVG lock icon scales `1 → 1.12 → 1` over 1s loop.
  - Underneath, a 64-char hex string materializes: each char `opacity-0 → 1` over 30ms per char using a client effect with `requestAnimationFrame` (total ~2s).
  - Progress label cycles "Hashing → Signing → Archiving" every 800ms.
- Server action `finalizePackage` completes → state `sealed`: rings settle, accent solid, checkmark icon, "Download ZIP" button enabled.
- Clicking Download triggers `/api/packages/[id]/download?token=...`.
- Toast `"Package {id} sealed at {timestamp} – 24 docs, 7 findings, 2 NC/CAPA"`.

### 6.7 Traceability Expansion
- Node click → `<NodeDetailDrawer>` slides in; double-click → `expandNode` action returns delta → new nodes animate in with spring-like CSS scale-up.
- Edge hover → edge highlighted and both endpoint nodes lift; tooltip shows `kind` relationship.
- `Focus on finding` floating button re-centers graph on root using client-side transform.

### 6.8 Kanban Advance (NC/CAPA)
- Drag card across columns (native HTML5 DnD or keyboard: `Space` pickup, `Arrow` move, `Space` drop).
- On drop: optimistic move + `advanceStage` action.
- If validation fails server-side (e.g., D5 before D4 complete), revert with `<Toast tone="warning">` explaining the gate.

---

## 7. Accessibility & Keyboard

### 7.1 Keyboard Shortcuts (global, bound in `src/lib/shortcuts.ts` hooked in `AppShell`)
- `Cmd/Ctrl + K` — SearchPalette open.
- `G` then `D` — go Dashboard.
- `G` then `A` — go Audits.
- `G` then `F` — go Findings.
- `G` then `N` — go NC & CAPA.
- `G` then `C` — go Copilot (Documents).
- `G` then `V` — go Vision.
- `G` then `T` — go Traceability.
- `G` then `S` — go Settings.
- `?` — open `<KeyboardHelpDialog>`.
- `Esc` — close any Dialog/Drawer/Popover.
- `/` — focus search within table.
- `J` / `K` — next/previous row in tables (Gmail-style).
- `Enter` on row — open detail.
- `Shift + Enter` on checklist — add note.
- `Shift + E` on finding — export CSV (scoped).

Implementation: a mini state-machine (`sequence: ['G']`) + `addEventListener('keydown')` on `window`; cleared after 1s or on Esc. Ignores keydowns when `event.target` is `<input>|<textarea>|[contenteditable]`.

### 7.2 Focus Management
- Dialogs/Drawers: focus trap + return focus to trigger; `aria-modal="true"`, labelled by title.
- SearchPalette: on open, focus search input; on close, return focus.
- Tabs: `aria-selected`, `role="tab"`, `tabpanel`, arrow keys move tabs.
- DataTable: `tbody` with `role="rowgroup"`, each row `role="row" tabindex=0`, cell `role="cell"`.
- Forms: `aria-describedby` for hints/errors; error summary top-of-form on submit.
- Toasts: `role="status"` (info/success) or `role="alert"` (error/warning); `aria-live` polite/assertive.
- Color-independence: severity chips also show letter (A/B/C) and an icon; anomaly dots include text label on hover.
- Motion: respect `prefers-reduced-motion` in animations (conditional `animate-*` classes via utility).

### 7.3 Copy & Translation
- All user-facing strings in `src/messages/de.json` + `src/messages/en.json` using nested namespaces: `navigation`, `dashboard`, `audits`, `findings`, `ncCapa`, `documents`, `vision`, `anomaly`, `traceability`, `suppliers`, `csr`, `rca`, `reports`, `settings`, `common`, `a11y`, `toasts`, `errors`.
- Use `useTranslations('namespace')` in client components; `getTranslations` in server components.

---

## 8. Performance

### 8.1 Suspense & Streaming
- Each heavy page renders a server component that launches queries in parallel (`Promise.all`) and uses `<Suspense fallback={<Skeleton.../>}>` around slow sections so above-the-fold KPIs arrive first.
- Examples:
  - Dashboard: KPI cards stream first; `<Suspense>` wraps `<UpcomingAuditsPanel>`, `<RecentFindingsTable>`, `<CsrComplianceRadial>`, `<AiInsightsFeed>` each independently.
  - Audit run: `<AuditRunHeader>` streams immediately; `<AuditChecklistPanel>` wrapped in Suspense.
  - Traceability: graph structure wrapped in Suspense with `<SkeletonGraph>`.
  - Documents: library streams; Copilot chat is client-side, no SSR block.

### 8.2 `loading.tsx` files per route
- `/dashboard/loading.tsx`, `/audits/loading.tsx`, `/audits/runs/[id]/loading.tsx`, `/findings/loading.tsx`, `/findings/[id]/loading.tsx`, `/nc-capa/loading.tsx`, `/nc-capa/[id]/loading.tsx`, `/documents/loading.tsx`, `/documents/[id]/loading.tsx`, `/vision/loading.tsx`, `/anomaly/loading.tsx`, `/traceability/loading.tsx`, `/suppliers/loading.tsx`, `/csr/loading.tsx`, `/rca/loading.tsx`, `/reports/loading.tsx`, `/settings/loading.tsx`.
- Each renders page-shaped skeletons using `<SkeletonRow>` + placeholder `<KpiCard skeleton>` etc.

### 8.3 Caching
- `unstable_cache` on query functions with tags as listed in §5.
- Dashboard `export const revalidate = 30`.
- Static-ish pages (Settings profile read) `cache-control` via `'use cache'` hint or `revalidate = 120`.
- `<Image>` from `next/image` not used for Vision (custom `<img>` for exact pixel overlay alignment with SVG viewBox).

### 8.4 Code Splitting
- Charts imported via `next/dynamic(() => import('@/components/charts/LineChartSpc'), { ssr:false, loading: () => <Skeleton/> })` — recharts is client-only and large.
- `<TraceabilityGraph>` and `<KanbanBoard>` and `<CopilotPanel>` likewise dynamic.
- SearchPalette dynamic with `ssr:false` — loaded on first shortcut press via a tiny bootstrap stub listening for `Cmd+K`.

### 8.5 Bundle Hygiene
- No `moment`, stick to `date-fns`.
- Avoid re-exporting entire `lucide-react` — import icons individually.
- All server actions keep Prisma imports only in `src/server/*`; client code never imports `@prisma/client`.

### 8.6 Streaming Responses
- `chat.streamRagAnswer` returns `ReadableStream` with small JSON lines.
- `anomaly.runDetection` optionally streams progress events for progress UI.
- Exports served via `/api/packages/[id]/download` with `Transfer-Encoding: chunked`.

---

## 9. File Layout Summary (tree under `src/`)

```
src/
  app/
    layout.tsx
    globals.css
    api/
      health/route.ts
      packages/[id]/download/route.ts
      vision/upload/route.ts
      insights/stream/route.ts
    [locale]/
      layout.tsx
      loading.tsx
      error.tsx
      not-found.tsx
      (auth)/login/page.tsx
      dashboard/{page,loading}.tsx
      audits/{page,loading}.tsx
      audits/runs/[id]/{page,loading,actions}.tsx|ts
      findings/{page,loading}.tsx
      findings/[id]/{page,loading,actions}.tsx|ts
      nc-capa/{page,loading}.tsx
      nc-capa/[id]/{page,loading,actions}.tsx|ts
      documents/{page,loading,actions}.tsx|ts
      documents/[id]/{page,loading}.tsx
      vision/{page,loading,actions}.tsx|ts
      anomaly/{page,loading,actions}.tsx|ts
      traceability/{page,loading,actions}.tsx|ts
      suppliers/{page,loading}.tsx
      csr/{page,loading,actions}.tsx|ts
      rca/{page,loading,actions}.tsx|ts
      reports/{page,loading,actions}.tsx|ts
      settings/{page,loading,actions}.tsx|ts
  components/
    layout/{AppShell,Sidebar,Header,Breadcrumbs,LocaleSwitcher,UserMenu,SearchPalette,SidebarCollapseToggle}.tsx
    data/{DataTable,KpiCard,SeverityChip,StatusBadge,EmptyState,SkeletonRow}.tsx
    forms/{Input,Select,Textarea,Checkbox,DatePicker,FormField,FormActions,FileDrop}.tsx
    charts/{LineChartSpc,BarChartFindings,RadialKpi,DistributionSpark}.tsx
    domain/{AuditChecklistRow,AuditChecklistPanel,AuditRunHeader,AuditSidebarRail,Finding8dStep,EightDStepper,EvidenceCard,CitationChip,DefectOverlaySvg,VisionStage,VisionImageList,DefectPanel,TraceabilityGraph,NodeDetailDrawer,WormSeal,CsrGapRow,KanbanBoard,NcCard,HypothesisList,FindingPicker,EvidencePack,SelectRunPanel,PackageContentsPreview}.tsx
    ai/{CopilotPanel,AiSuggestionCard,AiInsightsFeed}.tsx
    feedback/{Toast,Dialog,Drawer,ConfirmationDialog,ProgressBar,KeyboardHelpDialog}.tsx
    ui/{Button,Icon,Tabs,Tooltip,Popover,Disclosure,KeyboardShortcut}.tsx
  server/
    db/{prisma,audits,findings,ncCapa,documents,vision,timeseries,anomaly,trace,suppliers,csr,rca,packages,users,insights,kpi}.ts
    actions/shared.ts  // result types, error helpers
    auth/session.ts    // getCurrentUser() stub
    rag/{retrieve,stream}.ts
  lib/{cn,format,shortcuts,url-state,nav-config,prefers-motion}.ts
  hooks/{useOptimisticToast,useUrlState,useKeyboardSequence,useMediaQuery,useCopyToClipboard}.ts
  messages/{de,en}.json
  i18n/request.ts
  styles/globals.css  // base tokens, @layer base, .font-display utilities
  types/{domain,prisma-helpers,api}.ts
  middleware.ts       // next-intl middleware for locale routing
```

---

## 10. Locale & Intl Notes

- `src/middleware.ts` uses `createMiddleware` from `next-intl` with `locales:['de','en'], defaultLocale:'de', localeDetection:true`.
- `src/i18n/request.ts` loads `src/messages/${locale}.json`.
- Numbers/dates always via `useFormatter()` or `formatDate(date, locale)` helper so `de` shows `17.04.2026, 14:32` and `en` shows `Apr 17, 2026, 2:32 PM`.
- Severity labels translate: A→`Kritisch`/`Critical`, B→`Schwer`/`Major`, C→`Gering`/`Minor`.

---

## 11. Design System Use

- **Surfaces**: page body `bg-bg-base`; cards `bg-bg-surface border border-border rounded-lg`; elevated panels `bg-bg-elevated`; inputs `bg-bg-sunken border border-border focus:border-accent`.
- **Typography**: display headings `font-display` at `text-xl/2xl/3xl`; body `font-sans text-base`; monospace `font-mono` for hash, IDs, lot numbers, clause codes.
- **Accent usage**: primary buttons, active sidebar rails, focus rings (`focus-visible:ring-2 ring-accent ring-offset-2 ring-offset-bg-base`), anomaly + severity-A dots.
- **Severity gradient**: A uses `bg-defect-a/15 text-defect-a border border-defect-a/30`; B `defect-b`; C `defect-c`.
- **Status dots**: 6px circle colored by `status.*`.
- **Spacing**: rely on the custom tokens `sidebar/sidebar-rail/header/footbar` for global dimensions; normal page padding `p-6` (=24px) with `gap-4` grid gaps.
- **Animations**: entrance via `animate-fadeIn`, sidebar sheet via `animate-slideInRight`, skeletons via `animate-shimmer`, anomaly/worm via `animate-pulseSubtle`, progress via `animate-progressBar`.

---

## 12. Error Handling Conventions

- Server actions: return discriminated `{ok:true, data} | {ok:false, error}`; client components wrap dispatch in `try/catch` to additionally show `<Toast tone="error">` for network-level failures.
- Forms: field-level errors rendered under each `<FormField>` with `aria-describedby`; form-level errors in an alert box above `<FormActions>`.
- Route-level `error.tsx` boundaries catch render errors and offer `reset()`.
- Defensive empty states everywhere: `<EmptyState>` with guidance + primary action.

---

## 13. Execution Sequencing Guidance (for downstream agents)

1. Scaffold `src/` with layout, globals, i18n middleware, nav config, and design tokens integrated.
2. Implement primitives (`ui/`, `feedback/`, `forms/`, `data/` basics) + `AppShell`/`Sidebar`/`Header`.
3. Implement server DB modules returning typed seeded data (Prisma agent ships schema + seed in parallel).
4. Build Dashboard (hardest because it aggregates all entities), then Findings, then Audits + AuditRun.
5. Build Documents + CopilotPanel (streaming) as this de-risks the AI UX pattern reused in RCA.
6. Build NC & CAPA (kanban + stepper) — uses earlier primitives.
7. Build Vision + Anomaly + Traceability (custom SVG/canvas work).
8. Build CSR + Suppliers + RCA + Reports (depend on prior pages).
9. Settings last.

Each step should deliver its `loading.tsx`, `error.tsx`, and translation keys in `de.json`/`en.json` before moving on.

---

### Critical Files for Implementation
- `/Users/emidiodellapietra/tool for massimo plavsic/src/app/[locale]/layout.tsx`
- `/Users/emidiodellapietra/tool for massimo plavsic/src/components/layout/AppShell.tsx`
- `/Users/emidiodellapietra/tool for massimo plavsic/src/lib/nav-config.ts`
- `/Users/emidiodellapietra/tool for massimo plavsic/src/app/[locale]/dashboard/page.tsx`
- `/Users/emidiodellapietra/tool for massimo plavsic/src/server/db/prisma.ts`