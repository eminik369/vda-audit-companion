'use client';

import { Bell, Inbox, Mail, Plus, Save, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  AiSuggestionCard,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Chip,
  ClauseChip,
  ConfirmDialog,
  CountBadge,
  DataTable,
  Dialog,
  DistributionBars,
  Drawer,
  EmptyState,
  EvidenceCard,
  FormField,
  Hunk,
  IconButton,
  Input,
  Kbd,
  KpiCard,
  Label,
  Panel,
  Popover,
  ProgressBar,
  Radio,
  RadialKpi,
  ScrollArea,
  Select,
  Separator,
  SeverityChip,
  Skeleton,
  Sparkline,
  SpcChart,
  StatRow,
  StatusBadge,
  StencilDivider,
  Switch,
  TablePagination,
  TableToolbar,
  Textarea,
  Toast,
  ToastProvider,
  Tooltip,
  TrendLine,
  WormSeal,
  useToast,
  type Column,
  type SortState,
} from '@/components/ui';

interface RowSample {
  id: string;
  supplier: string;
  clause: string;
  severity: 'A' | 'B' | 'C';
  score: number;
  status: 'OPEN' | 'IN_PROGRESS' | 'CLOSED' | 'REJECTED';
}

interface KitchenSinkClientProps {
  rows: RowSample[];
  spc: { t: string; value: number }[];
  distribution: { category: string; value: number; severity: 'A' | 'B' | 'C' | 'neutral' }[];
  trend: { month: string; ppm: number; target: number }[];
  icons: Record<string, ReactNode>;
}

// ---------------------------------------------------------------------------
// Section wrapper for visual grouping in the catalog.
// ---------------------------------------------------------------------------
function Section({
  id,
  title,
  subtitle,
  children,
}: {
  id: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="flex flex-col gap-4 pb-10">
      <header className="flex items-baseline justify-between gap-3 border-b border-border-subtle pb-2">
        <div>
          <h2 className="font-display text-lg font-medium tracking-tight text-fg-primary">
            {title}
          </h2>
          {subtitle ? <p className="text-xs text-fg-muted">{subtitle}</p> : null}
        </div>
        <a
          href={`#${id}`}
          className="font-mono text-2xs text-fg-faint hover:text-accent"
        >
          #{id}
        </a>
      </header>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-sm border border-border-subtle bg-bg-surface px-3 py-3">
      <span className="label-caps w-32 shrink-0 text-fg-subtle">{label}</span>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Toast demo needs access to the provider context, so it's nested inline.
// ---------------------------------------------------------------------------
function ToastButtonsInner() {
  const { toast } = useToast();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="primary"
        size="sm"
        onClick={() =>
          toast({
            variant: 'success',
            title: 'Lot sealed',
            description: 'WORM hash persisted to audit log.',
          })
        }
      >
        Success
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          toast({
            variant: 'warning',
            title: 'Supplier certificate expiring',
            description: 'TISAX AL2 expires in 14 days.',
          })
        }
      >
        Warning
      </Button>
      <Button
        variant="destructive"
        size="sm"
        onClick={() =>
          toast({
            variant: 'danger',
            title: 'Signature mismatch',
            description: 'Re-run the verification flow.',
          })
        }
      >
        Danger
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          toast({
            variant: 'info',
            title: 'New AI suggestion',
            description: 'VDA 6.5 §3.2 classification proposed.',
          })
        }
      >
        Info
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function KitchenSinkClient({
  rows,
  spc,
  distribution,
  trend,
  icons,
}: KitchenSinkClientProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [switchOn, setSwitchOn] = useState(true);
  const [checkedA, setCheckedA] = useState(true);
  const [checkedB, setCheckedB] = useState(false);
  const [radio, setRadio] = useState<'ppap' | 'serial' | 'preseries'>('ppap');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<SortState | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [aiStatus, setAiStatus] = useState<'pending' | 'accepted' | 'rejected'>('pending');

  const columns: Column<RowSample>[] = [
    {
      id: 'id',
      header: 'Run ID',
      cell: (r) => r.id,
      sortable: true,
      mono: true,
    },
    { id: 'supplier', header: 'Supplier', cell: (r) => r.supplier, sortable: true },
    {
      id: 'clause',
      header: 'Clause',
      cell: (r) => <ClauseChip refText={r.clause} />,
    },
    {
      id: 'severity',
      header: 'Sev',
      cell: (r) => <SeverityChip severity={r.severity} />,
      width: '72px',
    },
    {
      id: 'score',
      header: 'Score',
      align: 'right',
      sortable: true,
      cell: (r) => <span className="font-mono tabular-nums">{r.score}</span>,
    },
    {
      id: 'status',
      header: 'Status',
      cell: (r) => (
        <StatusBadge
          label={r.status.replace('_', ' ')}
          tone={
            r.status === 'CLOSED'
              ? 'success'
              : r.status === 'REJECTED'
                ? 'danger'
                : r.status === 'IN_PROGRESS'
                  ? 'info'
                  : 'warning'
          }
        />
      ),
    },
  ];

  return (
    <ToastProvider>
      <div className="flex h-full min-h-screen w-full flex-col gap-6 overflow-y-auto bg-bg-base p-6 text-sm">
        <header className="space-y-2">
          <div className="label-caps text-accent">UI · Kitchen Sink</div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-fg-primary">
            AI Quality & Audit Companion — Primitives Catalog
          </h1>
          <p className="text-xs text-fg-muted">
            Preview every primitive with sample props. Use this page to verify
            hover/focus states, dark tokens, and type ramps. Route group is
            parenthesised so it does not affect URLs.
          </p>
        </header>

        <Section id="buttons" title="Buttons" subtitle="Variants, sizes, loading, icons.">
          <Row label="Variants">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive" leftIcon={<Trash2 />}>Destructive</Button>
            <IconButton icon={<Plus />} aria-label="Add" variant="secondary" />
          </Row>
          <Row label="Sizes">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </Row>
          <Row label="State">
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
            <Button leftIcon={<Save />} rightIcon={<Plus />}>With icons</Button>
          </Row>
        </Section>

        <Section id="inputs" title="Inputs" subtitle="Input, Textarea, Select, Checkbox, Switch, Radio.">
          <Row label="Inputs">
            <FormField label="Run ID" htmlFor="ex-run">
              <Input id="ex-run" mono placeholder="RUN-2026-0000" />
            </FormField>
            <FormField label="Email" htmlFor="ex-email" helperText="Project recipient.">
              <Input id="ex-email" type="email" placeholder="you@example.com" leftAddon={<Mail />} />
            </FormField>
            <FormField label="Invalid" errorText="Clause reference is required.">
              <Input invalid placeholder="e.g. IATF 9.2.2.4" />
            </FormField>
          </Row>
          <Row label="Textarea / Select">
            <FormField label="Notes" htmlFor="ex-note" className="w-72">
              <Textarea id="ex-note" placeholder="Free-form notes…" />
            </FormField>
            <FormField label="Status" htmlFor="ex-status" className="w-56">
              <Select id="ex-status" defaultValue="OPEN">
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="CLOSED">Closed</option>
              </Select>
            </FormField>
          </Row>
          <Row label="Choices">
            <label className="inline-flex items-center gap-2">
              <Checkbox checked={checkedA} onChange={(e) => setCheckedA(e.target.checked)} />
              <span>Accept terms</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <Checkbox indeterminate checked={checkedB} onChange={(e) => setCheckedB(e.target.checked)} />
              <span>Indeterminate</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <Switch checked={switchOn} onChange={(e) => setSwitchOn(e.target.checked)} />
              <span>{switchOn ? 'On' : 'Off'}</span>
            </label>
            <fieldset className="inline-flex items-center gap-3">
              <Label caps>Type</Label>
              {(['ppap', 'serial', 'preseries'] as const).map((v) => (
                <label key={v} className="inline-flex items-center gap-1.5">
                  <Radio name="ex-radio" checked={radio === v} onChange={() => setRadio(v)} />
                  <span className="text-xs">{v.toUpperCase()}</span>
                </label>
              ))}
            </fieldset>
          </Row>
        </Section>

        <Section id="surface" title="Surfaces & separators" subtitle="Card, Panel, Separator, StencilDivider, ScrollArea.">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Regular card</CardTitle>
                <CardDescription>Hairline border, hover strengthens.</CardDescription>
              </CardHeader>
              <CardContent>Sample content — mix any children.</CardContent>
              <CardFooter>
                <span className="text-2xs text-fg-subtle">Footer</span>
                <Button size="sm" variant="ghost">Action</Button>
              </CardFooter>
            </Card>
            <Card marked className="p-3">
              <div className="flex flex-col gap-1">
                <div className="label-caps text-fg-muted">Marked</div>
                <div className="text-sm">Tick-corner emphasis for sealed lots.</div>
              </div>
            </Card>
            <Panel className="rounded-sm border border-border-subtle p-3">
              <div className="flex items-center justify-between">
                <span className="label-caps text-fg-muted">Panel</span>
                <Separator orientation="vertical" className="h-4" />
                <span className="font-mono text-xs">grouping only</span>
              </div>
              <Separator className="my-2" subtle />
              <ScrollArea maxH="80px">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="text-2xs text-fg-subtle">scroll row {i + 1}</div>
                ))}
              </ScrollArea>
            </Panel>
          </div>
          <StencilDivider label="Section boundary" />
        </Section>

        <Section id="feedback" title="Feedback states" subtitle="EmptyState, Skeleton, ProgressBar, Tooltip, Popover.">
          <Row label="Empty state">
            <EmptyState
              icon={<Inbox />}
              title="Nothing here yet"
              description="Audit runs will appear in this list as they are scheduled."
              action={<Button size="sm" variant="secondary">New run</Button>}
            />
          </Row>
          <Row label="Skeleton">
            <div className="flex w-64 flex-col gap-2">
              <Skeleton variant="line" />
              <Skeleton variant="line" w="80%" />
              <Skeleton variant="row" />
            </div>
          </Row>
          <Row label="Progress">
            <div className="w-64 space-y-2">
              <ProgressBar />
              <ProgressBar value={0.35} />
              <ProgressBar value={0.82} />
            </div>
          </Row>
          <Row label="Overlays">
            <Tooltip content="IATF 9.2.2.4 — Internal audit plan">
              <Button size="sm" variant="ghost">
                Hover me
              </Button>
            </Tooltip>
            <Popover
              content={
                <div>
                  <div className="label-caps text-fg-subtle">Clause</div>
                  <div className="mt-1 text-xs">
                    The organization shall conduct internal audits at planned intervals.
                  </div>
                </div>
              }
            >
              <Button size="sm" variant="secondary">Open popover</Button>
            </Popover>
          </Row>
        </Section>

        <Section id="chips" title="Chips & status" subtitle="Chip, ClauseChip, SeverityChip, StatusBadge, CountBadge.">
          <Row label="Chips">
            <Chip>neutral</Chip>
            <Chip variant="accent" dot>accent</Chip>
            <Chip variant="status-success" dot>success</Chip>
            <Chip variant="status-warning" dot>warning</Chip>
            <Chip variant="status-danger" dot>danger</Chip>
            <Chip variant="status-info" dot>info</Chip>
          </Row>
          <Row label="Clause">
            <ClauseChip refText="IATF 9.2.2.4" />
            <ClauseChip refText="VDA 6.5 §3.2" />
            <ClauseChip
              refText="IATF 10.2.3"
              popoverContent="Nonconformity and corrective action — takes precedence over supplier SOPs."
            />
          </Row>
          <Row label="Severity">
            <SeverityChip severity="A" showLabel />
            <SeverityChip severity="B" showLabel />
            <SeverityChip severity="C" showLabel />
            <SeverityChip severity="A" selected />
          </Row>
          <Row label="Status badge">
            <StatusBadge label="OPEN" tone="warning" />
            <StatusBadge label="IN PROGRESS" tone="info" />
            <StatusBadge label="CLOSED" tone="success" />
            <StatusBadge label="REJECTED" tone="danger" />
            <StatusBadge label="NEUTRAL" tone="neutral" />
          </Row>
          <Row label="Counts">
            <CountBadge value={3} />
            <CountBadge value={12} />
            <CountBadge value={1024} max={999} />
            <CountBadge value="99+" compact={false} />
          </Row>
        </Section>

        <Section id="kpis" title="KPIs & stats" subtitle="KpiCard, StatRow, Sparkline.">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <KpiCard
              label="PPM · last 30d"
              value="248"
              unit="ppm"
              trend={{ direction: 'down', value: '-12%', positive: true }}
              sparkline={<Sparkline data={[290, 280, 270, 275, 260, 255, 252, 248]} filled />}
              grain
              accentBar
            />
            <KpiCard
              label="Open findings"
              value="14"
              trend={{ direction: 'up', value: '+3', positive: false }}
              sparkline={<Sparkline data={[8, 9, 12, 14, 13, 14, 14, 14]} />}
            />
            <KpiCard
              label="Audit coverage"
              value="87%"
              trend={{ direction: 'flat', value: '±0' }}
            />
            <KpiCard
              label="Supplier risk"
              value="2.4"
              unit="/5"
              sparkline={<Sparkline data={[2.1, 2.3, 2.5, 2.4, 2.3, 2.4]} />}
            />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Run summary</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <StatRow label="Run ID" value="RUN-2026-1034" mono />
              <StatRow label="Supplier" value="ACME Precision S.p.A." />
              <StatRow label="Opened" value="2026-04-17 09:22Z" mono />
              <StatRow label="Owner" value="Massimo P." />
              <StatRow label="Findings" value="7" mono />
              <StatRow label="Score" value="82 / 100" mono />
            </CardContent>
          </Card>
        </Section>

        <Section id="tables" title="Data table" subtitle="Generic typed table with sort, selection, row actions.">
          <Card>
            <TableToolbar
              searchValue=""
              onSearchChange={() => undefined}
              filterSlot={
                <Button size="sm" variant="secondary">Filter</Button>
              }
              actionsSlot={
                <>
                  <Button size="sm" variant="ghost">Export</Button>
                  <Button size="sm" variant="primary" leftIcon={<Plus />}>
                    New run
                  </Button>
                </>
              }
            />
            <DataTable
              columns={columns}
              data={rows}
              rowKey={(r) => r.id}
              selected={selected}
              onSelectedChange={setSelected}
              sort={sort}
              onSortChange={setSort}
              onRowClick={() => undefined}
              onRowAction={() => undefined}
            />
            <TablePagination
              page={page}
              pageSize={pageSize}
              total={rows.length * 4}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </Card>
        </Section>

        <Section id="overlays" title="Dialog / Drawer / Toast" subtitle="Portal-driven overlays and confirmation.">
          <Row label="Open">
            <Button onClick={() => setDialogOpen(true)} variant="secondary">Dialog</Button>
            <Button onClick={() => setDrawerOpen(true)} variant="secondary">Drawer</Button>
            <Button onClick={() => setConfirmOpen(true)} variant="destructive">Confirm delete</Button>
          </Row>
          <Row label="Toast">
            <ToastButtonsInner />
          </Row>
          <Row label="Inline toast">
            <Toast
              variant="success"
              title="Run signed"
              description="Hash 9f2e3c… recorded to WORM log."
            />
          </Row>
        </Section>

        <Section id="nav" title="Navigation" subtitle="Breadcrumbs, Kbd.">
          <Row label="Breadcrumbs">
            <Breadcrumbs
              entries={[
                { label: 'Audits', href: '/audits' },
                { label: 'Suppliers', href: '/audits/suppliers' },
                { label: 'RUN-2026-1034' },
              ]}
            />
          </Row>
          <Row label="Keyboard">
            <span className="text-xs text-fg-muted">Open command palette:</span>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </Row>
        </Section>

        <Section id="charts" title="Charts" subtitle="Recharts wrappers with house style.">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>SPC · Dimension A</CardTitle>
                <CardDescription>USL / LCL reference lines, ringed diamonds for OOS.</CardDescription>
              </CardHeader>
              <CardContent>
                <SpcChart data={spc} usl={24} lsl={16} mean={20} unit="mm" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Finding distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <DistributionBars data={distribution} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>PPM trend</CardTitle>
              </CardHeader>
              <CardContent>
                <TrendLine
                  data={trend}
                  xKey="month"
                  series={[
                    { id: 'ppm', label: 'PPM', color: 'hsl(24 95% 55%)' },
                    { id: 'target', label: 'Target', dashed: true, color: 'hsl(220 8% 55%)' },
                  ]}
                  unit=""
                />
              </CardContent>
            </Card>
            <Card className="flex items-center justify-center p-6">
              <RadialKpi value={87} sublabel="Coverage" />
            </Card>
          </div>
        </Section>

        <Section id="domain" title="Domain widgets" subtitle="Evidence, Hunk, AiSuggestion, WormSeal.">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <EvidenceCard
              kind="PDF"
              title="Control plan rev. 4"
              clauseRef="IATF 8.5.1"
              timestamp="2026-04-11 14:02Z"
              hash="9f2e3c8a21b6e74c1d0f"
            />
            <EvidenceCard
              kind="IMAGE"
              title="Dimensional gauge photo"
              clauseRef="VDA 6.5 §3.2"
              timestamp="2026-04-12 08:41Z"
              hash="7d41a2cf88e01bd9"
            />
          </div>
          <Hunk
            title="Thread depth out of tolerance"
            clauseRef="IATF 8.3.4.1"
            severity="A"
            defaultOpen
            headerMeta="L.INSP-12"
            sample={
              <div className="font-mono text-2xs text-fg-muted">
                Measurement: 3.94 mm
                <br />
                Target: 4.00 ± 0.05
              </div>
            }
          >
            <p className="text-xs text-fg-muted">
              Sample #12 shows a thread depth of 3.94 mm versus the 4.00 ± 0.05 spec.
              Root-cause investigation recommended (RCA · D3 containment pending).
            </p>
          </Hunk>
          <AiSuggestionCard
            title="Probable root cause: tool wear on station B"
            explanation="Clustering of OOS points at 14:00 and 18:00 aligns with shift changeover and known blade fatigue. Consider scheduling preventive replacement."
            evidence={[
              { id: 'e1', label: 'SPC drift', clauseRef: 'IATF 9.1.1.1' },
              { id: 'e2', label: '2 events @ 18:00' },
            ]}
            confidence={0.87}
            status={aiStatus}
            onAccept={() => setAiStatus('accepted')}
            onReject={() => setAiStatus('rejected')}
          />
          <div className="flex items-center gap-6">
            <WormSeal
              hash="9f2e3c8a21b6e74c1d0f4598abcd1234"
              signedAt={new Date('2026-04-17T10:15:00Z')}
              signedBy="M. Plavsic"
              animate
            />
            <div className="text-xs text-fg-muted">
              WORM-sealed audit package, hash anchored to the evidence chain.
            </div>
          </div>
        </Section>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Create audit run"
          description="Schedule a new supplier audit for the selected product line."
          footer={
            <>
              <Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={() => setDialogOpen(false)}>
                Schedule
              </Button>
            </>
          }
        >
          <FormField label="Supplier">
            <Select defaultValue="ACME">
              <option value="ACME">ACME Precision</option>
              <option value="BETA">Beta Forge</option>
            </Select>
          </FormField>
          <div className="mt-3">
            <FormField label="Notes">
              <Textarea placeholder="Context, scope, stakeholders…" />
            </FormField>
          </div>
        </Dialog>

        <Drawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          title="RUN-2026-1034"
          description="ACME Precision S.p.A. · VDA 6.5"
          footer={
            <>
              <Button variant="ghost" onClick={() => setDrawerOpen(false)}>Close</Button>
              <Button variant="primary" leftIcon={<Bell />}>Subscribe</Button>
            </>
          }
        >
          <div className="space-y-2">
            <StatRow label="Run ID" value="RUN-2026-1034" mono />
            <StatRow label="Owner" value="Massimo P." />
            <StatRow label="Status" value={<StatusBadge label="OPEN" tone="warning" />} />
            <Separator subtle />
            <p className="text-xs text-fg-muted">
              Drawer content is scrollable; ideal for detail panes + timelines.
            </p>
          </div>
        </Drawer>

        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Delete audit run?"
          description="This action is irreversible. Evidence will be soft-deleted and archived."
          onConfirm={() => setConfirmOpen(false)}
        />
      </div>
    </ToastProvider>
  );
}
