'use client';

import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import {
  Button,
  CountBadge,
  DataTable,
  EmptyState,
  StatusBadge,
  TableToolbar,
  type Column,
  type StatusBadgeTone,
} from '@/components/ui';
import type {
  AuditProgramRow,
  AuditPlanRow,
  AuditRunRow,
} from '@/server/queries/audits';
import { NewAuditPlanDialog } from './NewAuditPlanDialog';

type Tab = 'programs' | 'plans' | 'runs';

function runStatusTone(status: string): StatusBadgeTone {
  switch (status) {
    case 'REPORTED':
    case 'SIGNED':
      return 'success';
    case 'IN_PROGRESS':
      return 'info';
    case 'CANCELLED':
      return 'danger';
    case 'SCHEDULED':
      return 'warning';
    default:
      return 'neutral';
  }
}

function planStatusTone(status: string): StatusBadgeTone {
  switch (status) {
    case 'DONE':
      return 'success';
    case 'IN_PROGRESS':
      return 'info';
    case 'PLANNED':
      return 'warning';
    case 'CANCELLED':
      return 'danger';
    default:
      return 'neutral';
  }
}

function programStatusTone(status: string): StatusBadgeTone {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'DRAFT':
      return 'info';
    case 'ARCHIVED':
      return 'neutral';
    default:
      return 'neutral';
  }
}

function formatDate(s: string | null): string {
  if (!s) return '—';
  return s.slice(0, 10);
}

interface AuditsTabsProps {
  locale: string;
  initialTab: Tab;
  programs: AuditProgramRow[];
  plans: AuditPlanRow[];
  runs: AuditRunRow[];
}

export function AuditsTabs({
  locale: _locale,
  initialTab,
  programs,
  plans,
  runs,
}: AuditsTabsProps) {
  const t = useTranslations('audits');
  const tCol = useTranslations('audits.columns');
  const tTabs = useTranslations('audits.tabs');
  const tEmpty = useTranslations('audits.empty');
  const router = useRouter();
  const pathname = usePathname();

  const [tab, setTab] = useState<Tab>(initialTab);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const changeTab = (next: Tab) => {
    setTab(next);
    // Preserve URL state.
    const qs = new URLSearchParams();
    qs.set('tab', next);
    router.replace(`${pathname}?${qs.toString()}`);
  };

  const filteredPrograms = useMemo(
    () =>
      programs.filter((p) =>
        search
          ? `${p.name} ${p.customer?.name ?? ''}`.toLowerCase().includes(search.toLowerCase())
          : true,
      ),
    [programs, search],
  );

  const filteredPlans = useMemo(
    () =>
      plans.filter((p) =>
        search
          ? `${p.programName} ${p.productPart} ${p.productFamily}`
              .toLowerCase()
              .includes(search.toLowerCase())
          : true,
      ),
    [plans, search],
  );

  const filteredRuns = useMemo(
    () =>
      runs.filter((r) =>
        search
          ? `${r.productPart} ${r.productFamily} ${r.leadAuditorName}`
              .toLowerCase()
              .includes(search.toLowerCase())
          : true,
      ),
    [runs, search],
  );

  const programColumns: Column<AuditProgramRow>[] = [
    {
      id: 'name',
      header: tCol('name'),
      cell: (r) => <span className="font-mono tabular-nums">{r.name}</span>,
      mono: true,
    },
    {
      id: 'customer',
      header: t('filters.supplier'),
      cell: (r) => <span>{r.customer?.name ?? '—'}</span>,
    },
    {
      id: 'year',
      header: 'Year',
      cell: (r) => <span className="font-mono tabular-nums">{r.year}</span>,
      width: '80px',
    },
    {
      id: 'plans',
      header: tCol('plan'),
      cell: (r) => <CountBadge value={r.plansCount} />,
      width: '80px',
    },
    {
      id: 'runs',
      header: tTabs('runs'),
      cell: (r) => <CountBadge value={r.runsCount} />,
      width: '80px',
    },
    {
      id: 'status',
      header: tCol('status'),
      cell: (r) => <StatusBadge tone={programStatusTone(r.status)} label={r.status} />,
      width: '120px',
    },
  ];

  const planColumns: Column<AuditPlanRow>[] = [
    {
      id: 'program',
      header: tCol('program'),
      cell: (r) => <span className="font-mono text-xs">{r.programName}</span>,
      mono: true,
    },
    {
      id: 'product',
      header: tCol('product'),
      cell: (r) => (
        <div className="flex flex-col">
          <span className="truncate text-fg-primary">{r.productFamily}</span>
          <span className="font-mono text-2xs text-fg-subtle">{r.productPart}</span>
        </div>
      ),
    },
    {
      id: 'scheduledFor',
      header: tCol('scheduledFor'),
      cell: (r) => (
        <span className="font-mono tabular-nums text-xs">{formatDate(r.scheduledFor)}</span>
      ),
      mono: true,
      width: '120px',
    },
    {
      id: 'frequency',
      header: tCol('frequency'),
      cell: (r) => <span className="font-mono text-xs">{r.frequencyMonths}m</span>,
      width: '80px',
    },
    {
      id: 'runs',
      header: tTabs('runs'),
      cell: (r) => <CountBadge value={r.runsCount} />,
      width: '80px',
    },
    {
      id: 'status',
      header: tCol('status'),
      cell: (r) => <StatusBadge tone={planStatusTone(r.status)} label={r.status} />,
      width: '120px',
    },
  ];

  const runColumns: Column<AuditRunRow>[] = [
    {
      id: 'partNumber',
      header: tCol('id'),
      cell: (r) => <span className="font-mono text-xs">{r.productPart}</span>,
      mono: true,
      width: '140px',
    },
    {
      id: 'product',
      header: tCol('product'),
      cell: (r) => (
        <div className="flex flex-col">
          <span className="truncate text-fg-primary">{r.productFamily}</span>
          <span className="font-mono text-2xs text-fg-subtle">{r.productPart}</span>
        </div>
      ),
    },
    {
      id: 'auditor',
      header: tCol('auditor'),
      cell: (r) => <span className="text-xs text-fg-muted">{r.leadAuditorName}</span>,
      width: '160px',
    },
    {
      id: 'startedAt',
      header: tCol('scheduledFor'),
      cell: (r) => (
        <span className="font-mono tabular-nums text-xs">
          {formatDate(r.startedAt ?? r.completedAt)}
        </span>
      ),
      mono: true,
      width: '120px',
    },
    {
      id: 'findings',
      header: tCol('findings'),
      cell: (r) => <CountBadge value={r.findingsCount} />,
      width: '80px',
    },
    {
      id: 'status',
      header: tCol('status'),
      cell: (r) => <StatusBadge tone={runStatusTone(r.status)} label={r.status} />,
      width: '120px',
    },
  ];

  return (
    <>
      <div className="flex items-center gap-1 border-b border-border px-6 pt-3">
        {(['programs', 'plans', 'runs'] as const).map((k) => {
          const active = k === tab;
          return (
            <button
              key={k}
              type="button"
              onClick={() => changeTab(k)}
              aria-selected={active}
              role="tab"
              className={`label-caps relative h-9 px-3 text-fg-muted transition-colors hover:text-fg-primary ${
                active ? 'text-fg-primary' : ''
              }`}
            >
              {tTabs(k)}
              {active ? (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <TableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t('filters.search' as never) ?? 'Search'}
        actionsSlot={
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => setDialogOpen(true)}
          >
            {t('newPlan')}
          </Button>
        }
      />

      <div className="flex-1 overflow-auto">
        {tab === 'programs' ? (
          <DataTable
            columns={programColumns}
            data={filteredPrograms}
            rowKey={(r) => r.id}
            empty={<EmptyState title={tEmpty('programs')} />}
          />
        ) : tab === 'plans' ? (
          <DataTable
            columns={planColumns}
            data={filteredPlans}
            rowKey={(r) => r.id}
            empty={<EmptyState title={tEmpty('plans')} />}
          />
        ) : (
          <DataTable
            columns={runColumns}
            data={filteredRuns}
            rowKey={(r) => r.id}
            onRowClick={(row) => router.push(`/audits/runs/${row.id}`)}
            empty={<EmptyState title={tEmpty('runs')} />}
          />
        )}
      </div>

      <NewAuditPlanDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
