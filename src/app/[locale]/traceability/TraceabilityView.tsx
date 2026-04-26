'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/Input';
import { Search } from 'lucide-react';

interface Node {
  id: string;
  type: string;
  label: string;
  refId?: string;
  metadata?: Record<string, unknown>;
}

interface Edge {
  id: string;
  fromId: string;
  toId: string;
  kind: string;
}

interface Graph {
  nodes: Node[];
  edges: Edge[];
}

const TYPE_COLORS: Record<string, string> = {
  SUPPLIER: 'hsl(200 80% 55%)',
  MATERIAL_LOT: 'hsl(145 55% 45%)',
  PRODUCTION_LOT: 'hsl(24 95% 55%)',
  LOT: 'hsl(24 95% 55%)',
  SERIAL: 'hsl(220 8% 65%)',
  AUDIT_RUN: 'hsl(280 70% 60%)',
  FINDING: 'hsl(0 75% 55%)',
  DOCUMENT: 'hsl(38 92% 52%)',
  TEST: 'hsl(160 60% 50%)',
};

const TYPE_ORDER = [
  'SUPPLIER',
  'MATERIAL_LOT',
  'PRODUCTION_LOT',
  'LOT',
  'TEST',
  'SERIAL',
  'AUDIT_RUN',
  'FINDING',
  'DOCUMENT',
];

export function TraceabilityView({ graph }: { graph: Graph }) {
  const t = useTranslations('traceability');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Node | null>(null);

  const filtered = useMemo(() => {
    if (!q) return graph;
    const needle = q.toLowerCase();
    const matching = new Set(
      graph.nodes
        .filter((n) => (n.label + ' ' + (n.refId ?? '')).toLowerCase().includes(needle))
        .map((n) => n.id),
    );
    const expanded = new Set(matching);
    graph.edges.forEach((e) => {
      if (matching.has(e.fromId) || matching.has(e.toId)) {
        expanded.add(e.fromId);
        expanded.add(e.toId);
      }
    });
    return {
      nodes: graph.nodes.filter((n) => expanded.has(n.id)).slice(0, 60),
      edges: graph.edges.filter((e) => expanded.has(e.fromId) && expanded.has(e.toId)),
    };
  }, [graph, q]);

  // Layered layout by node type
  const positioned = useMemo(() => {
    const cols: Record<string, Node[]> = {};
    for (const n of filtered.nodes.slice(0, 80)) {
      const type = TYPE_ORDER.includes(n.type) ? n.type : 'DOCUMENT';
      (cols[type] = cols[type] || []).push(n);
    }
    const colKeys = TYPE_ORDER.filter((t) => cols[t]);
    const colWidth = 1200 / Math.max(colKeys.length, 1);
    const nodeMap = new Map<string, { x: number; y: number; n: Node }>();
    colKeys.forEach((typ, ci) => {
      const items = cols[typ];
      const rowHeight = 640 / Math.max(items.length, 1);
      items.forEach((n, ri) => {
        nodeMap.set(n.id, {
          x: ci * colWidth + colWidth / 2,
          y: ri * rowHeight + rowHeight / 2,
          n,
        });
      });
    });
    return nodeMap;
  }, [filtered]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="pl-9"
          />
        </div>
        <span className="font-mono text-xs text-fg-subtle">
          {filtered.nodes.length} nodes · {filtered.edges.length} edges
        </span>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-9 overflow-hidden rounded-lg border border-border bg-bg-sunken">
          <svg
            viewBox="0 0 1200 640"
            className="block h-[640px] w-full"
          >
            <defs>
              <pattern id="tgrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="hsl(220 10% 14%)" strokeWidth="0.5" />
              </pattern>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                <path d="M0,0 L0,8 L7,4 z" fill="hsl(220 8% 42%)" />
              </marker>
            </defs>
            <rect width="1200" height="640" fill="url(#tgrid)" />

            {filtered.edges.slice(0, 400).map((e) => {
              const a = positioned.get(e.fromId);
              const b = positioned.get(e.toId);
              if (!a || !b) return null;
              return (
                <line
                  key={e.id}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="hsl(220 8% 30%)"
                  strokeWidth="1"
                  markerEnd="url(#arrow)"
                  opacity="0.6"
                />
              );
            })}

            {Array.from(positioned.values()).map(({ x, y, n }) => {
              const color = TYPE_COLORS[n.type] ?? 'hsl(220 8% 65%)';
              const active = selected?.id === n.id;
              return (
                <g
                  key={n.id}
                  onClick={() => setSelected(n)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={active ? 10 : 6}
                    fill={color}
                    fillOpacity={active ? 1 : 0.6}
                    stroke={active ? 'hsl(24 95% 55%)' : color}
                    strokeWidth={active ? 2 : 0.5}
                  />
                  <text
                    x={x}
                    y={y - 12}
                    fontSize="9"
                    fontFamily="var(--font-jetbrains-mono)"
                    fill="hsl(220 10% 95%)"
                    textAnchor="middle"
                  >
                    {(n.refId ?? n.label).slice(0, 14)}
                  </text>
                </g>
              );
            })}

            {/* Column labels */}
            {TYPE_ORDER.filter((t) => filtered.nodes.some((n) => n.type === t)).map(
              (typ, ci, arr) => {
                const colWidth = 1200 / arr.length;
                return (
                  <text
                    key={typ}
                    x={ci * colWidth + colWidth / 2}
                    y={24}
                    fontSize="10"
                    fontFamily="var(--font-jetbrains-mono)"
                    fill="hsl(220 8% 42%)"
                    textAnchor="middle"
                    letterSpacing="2"
                  >
                    {typ.replace('_', ' ')}
                  </text>
                );
              },
            )}
          </svg>
        </div>

        <aside className="col-span-3 rounded-lg border border-border bg-bg-elevated p-4">
          {selected ? (
            <div className="space-y-3">
              <span className="label-caps text-fg-subtle">Node</span>
              <h3 className="font-display text-base text-fg-primary">{selected.label}</h3>
              <div className="space-y-2 text-xs">
                <Field label="ID" value={selected.id.slice(0, 10)} mono />
                <Field label="Type" value={selected.type} mono />
                {selected.refId && <Field label="Ref" value={selected.refId} mono />}
              </div>
              <div className="flex items-center gap-2 pt-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: TYPE_COLORS[selected.type] ?? '#888' }}
                />
                <span className="font-mono text-2xs text-fg-muted">
                  {TYPE_COLORS[selected.type] ?? 'hsl(220 8% 65%)'}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <h3 className="label-caps text-fg-subtle">Legend</h3>
              <ul className="space-y-2">
                {Object.entries(TYPE_COLORS).map(([typ, color]) => (
                  <li key={typ} className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-mono text-fg-muted">{typ}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="label-caps-2xs text-fg-subtle">{label}</span>
      <span className={mono ? 'font-mono text-fg-primary' : 'text-fg-primary'}>{value}</span>
    </div>
  );
}
