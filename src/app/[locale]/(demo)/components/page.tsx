import {
  AlertTriangle,
  Archive,
  Box,
  FileText,
  Filter,
  Inbox,
  PackageCheck,
  Search,
  Settings,
  Shield,
} from 'lucide-react';
import type { Metadata } from 'next';
import { KitchenSinkClient } from './client';

export const metadata: Metadata = {
  title: 'UI Primitives · Kitchen Sink',
  description: 'Catalog of every UI primitive with sample props.',
  robots: { index: false, follow: false },
};

// ---------------------------------------------------------------------------
// Sample data (server-side). The client component below reads from this
// payload and renders the interactive demo tree.
// ---------------------------------------------------------------------------

const sampleRows = Array.from({ length: 8 }).map((_, i) => ({
  id: `RUN-2026-${String(1034 + i).padStart(4, '0')}`,
  supplier: `Supplier ${String.fromCharCode(65 + (i % 6))}`,
  clause: `IATF 9.2.2.${(i % 6) + 1}`,
  severity: (['A', 'B', 'C'] as const)[i % 3],
  score: 78 + (i % 5) * 3,
  status: (['OPEN', 'IN_PROGRESS', 'CLOSED', 'REJECTED'] as const)[i % 4],
}));

const spcSeries = Array.from({ length: 32 }).map((_, i) => ({
  t: `T${String(i + 1).padStart(2, '0')}`,
  value:
    20 +
    Math.sin(i / 3) * 2 +
    (i === 5 ? 8 : 0) +
    (i === 22 ? -7 : 0) +
    Math.random() * 0.8,
}));

const distribution = [
  { category: 'Dimensional', value: 14, severity: 'A' as const },
  { category: 'Functional', value: 9, severity: 'B' as const },
  { category: 'Material', value: 6, severity: 'C' as const },
  { category: 'Packaging', value: 4, severity: 'neutral' as const },
  { category: 'Traceability', value: 3, severity: 'neutral' as const },
];

const trendData = Array.from({ length: 12 }).map((_, i) => ({
  month: `M${i + 1}`,
  ppm: 320 - i * 12 + Math.round(Math.sin(i / 2) * 18),
  target: 250,
}));

const sidebarIcons = {
  inbox: <Inbox />,
  findings: <AlertTriangle />,
  audits: <PackageCheck />,
  suppliers: <Archive />,
  docs: <FileText />,
  settings: <Settings />,
  security: <Shield />,
  search: <Search />,
  filter: <Filter />,
  box: <Box />,
};

export default function ComponentsKitchenSinkPage() {
  return (
    <KitchenSinkClient
      rows={sampleRows}
      spc={spcSeries}
      distribution={distribution}
      trend={trendData}
      icons={sidebarIcons}
    />
  );
}
