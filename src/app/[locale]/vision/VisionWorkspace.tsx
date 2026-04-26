'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { VisionRow } from '@/server/queries/vision';
import { StatusBadge, type StatusBadgeTone } from '@/components/ui/StatusBadge';
import { SeverityChip } from '@/components/ui/SeverityChip';
import { Button } from '@/components/ui/Button';
import { ScanSearch, RefreshCw } from 'lucide-react';

interface Defect {
  id?: string;
  label: string;
  defectClass: 'A' | 'B' | 'C';
  confidence: number;
  bboxX: number;
  bboxY: number;
  bboxW: number;
  bboxH: number;
}

interface Detail {
  id: string;
  imageUrl: string;
  overallResult: string;
  capturedAt: string;
  defects: Defect[];
}

interface Props {
  rows: VisionRow[];
  initial: Detail | null;
}

function resultTone(r: string): StatusBadgeTone {
  if (r === 'PASS' || r === 'OK') return 'success';
  if (r === 'FAIL' || r === 'NOK') return 'danger';
  if (r === 'REVIEW') return 'warning';
  return 'neutral';
}

export function VisionWorkspace({ rows, initial }: Props) {
  const t = useTranslations('vision');
  const [selectedId, setSelectedId] = useState<string | null>(initial?.id ?? rows[0]?.id ?? null);
  const [detail, setDetail] = useState<Detail | null>(initial ?? null);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!selectedId || detail?.id === selectedId) return;
    let cancel = false;
    (async () => {
      try {
        const res = await fetch(`/api/vision/${selectedId}`);
        if (!cancel && res.ok) setDetail(await res.json());
      } catch {
        /* noop */
      }
    })();
    return () => {
      cancel = true;
    };
  }, [selectedId, detail?.id]);

  useEffect(() => {
    if (detail) {
      setScanning(true);
      const t2 = setTimeout(() => setScanning(false), 1200);
      return () => clearTimeout(t2);
    }
  }, [detail?.id]);

  const rerun = () => {
    setScanning(true);
    setTimeout(() => setScanning(false), 1200);
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      <aside className="col-span-4 max-h-[76vh] overflow-y-auto rounded-lg border border-border bg-bg-surface p-2">
        <div className="mb-2 px-2 label-caps-2xs text-fg-subtle">
          {t('inspectionList')} · {rows.length}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {rows.slice(0, 40).map((r: any) => (
            <button
              key={r.id}
              onClick={() => setSelectedId(r.id)}
              className={`flex flex-col gap-1 rounded-sm border p-2 text-left transition-colors ${
                selectedId === r.id
                  ? 'border-accent-muted bg-accent-faint/20'
                  : 'border-border-subtle bg-bg-elevated hover:bg-bg-hover'
              }`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border border-border-subtle bg-bg-sunken">
                <svg viewBox="0 0 100 75" className="h-full w-full">
                  <defs>
                    <linearGradient id={`g-${r.id}`} x1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="hsl(220 13% 18%)" />
                      <stop offset="1" stopColor="hsl(220 14% 8%)" />
                    </linearGradient>
                  </defs>
                  <rect width="100" height="75" fill={`url(#g-${r.id})`} />
                  <g stroke="hsl(220 10% 26%)" strokeWidth="0.5" fill="none">
                    <path d="M 10 20 L 90 20 M 10 40 L 90 40 M 10 60 L 90 60" />
                    <circle cx="50" cy="37" r="18" />
                    <rect x="20" y="27" width="60" height="20" />
                  </g>
                </svg>
              </div>
              <div className="flex items-center justify-between font-mono text-2xs text-fg-muted">
                <span>{(r.lotNumber ?? r.lot?.lotNumber ?? '—').slice(-8)}</span>
                <StatusBadge tone={resultTone(r.overallResult ?? 'REVIEW')} label={(r.overallResult ?? 'R').slice(0, 4)} hideDot />
              </div>
            </button>
          ))}
        </div>
      </aside>

      <div className="col-span-8 space-y-3">
        {!detail ? (
          <div className="rounded-lg border border-border bg-bg-elevated p-10 text-center text-sm text-fg-subtle">
            {t('selectInspection')}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm tabular-nums text-fg-primary">
                  V-{detail.id.slice(0, 6).toUpperCase()}
                </span>
                <StatusBadge tone={resultTone(detail.overallResult)} label={detail.overallResult} />
                <span className="font-mono text-xs text-fg-muted">
                  {detail.defects.length} {t('detectedDefects')}
                </span>
              </div>
              <Button variant="secondary" size="sm" onClick={rerun} disabled={scanning}>
                <RefreshCw className={`mr-2 h-4 w-4 ${scanning ? 'animate-spin' : ''}`} />
                {t('runDetection')}
              </Button>
            </div>

            <div className="relative overflow-hidden rounded-lg border border-strong bg-bg-sunken">
              <svg
                viewBox="0 0 1000 600"
                className="aspect-[16/10] w-full"
                style={{ background: 'radial-gradient(ellipse at center, hsl(220 13% 12%), hsl(220 14% 5%))' }}
              >
                <defs>
                  <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                    <path d="M 50 0 L 0 0 0 50" fill="none" stroke="hsl(220 10% 18%)" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="1000" height="600" fill="url(#grid)" />
                {/* Fake technical drawing of a part */}
                <g stroke="hsl(220 10% 40%)" strokeWidth="1.5" fill="none">
                  <circle cx="500" cy="300" r="200" />
                  <circle cx="500" cy="300" r="140" />
                  <circle cx="500" cy="300" r="40" />
                  <line x1="500" y1="100" x2="500" y2="500" />
                  <line x1="300" y1="300" x2="700" y2="300" />
                </g>
                {/* Defect bounding boxes */}
                {detail.defects.map((d, i) => {
                  const x = (d.bboxX ?? 0.2 + i * 0.15) * 1000;
                  const y = (d.bboxY ?? 0.2 + (i % 3) * 0.2) * 600;
                  const w = Math.max((d.bboxW ?? 0.1) * 1000, 60);
                  const h = Math.max((d.bboxH ?? 0.1) * 600, 40);
                  const color =
                    d.defectClass === 'A'
                      ? 'hsl(355 78% 48%)'
                      : d.defectClass === 'B'
                        ? 'hsl(28 90% 52%)'
                        : 'hsl(48 95% 55%)';
                  return (
                    <g key={i}>
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        stroke={color}
                        strokeWidth="1.5"
                        fill="none"
                      />
                      {/* L-corners */}
                      <path d={`M ${x} ${y + 8} L ${x} ${y} L ${x + 8} ${y}`} stroke={color} strokeWidth="2" fill="none" />
                      <path d={`M ${x + w - 8} ${y} L ${x + w} ${y} L ${x + w} ${y + 8}`} stroke={color} strokeWidth="2" fill="none" />
                      <path d={`M ${x} ${y + h - 8} L ${x} ${y + h} L ${x + 8} ${y + h}`} stroke={color} strokeWidth="2" fill="none" />
                      <path d={`M ${x + w - 8} ${y + h} L ${x + w} ${y + h} L ${x + w} ${y + h - 8}`} stroke={color} strokeWidth="2" fill="none" />
                      {/* Label box top-left */}
                      <rect x={x} y={y - 20} width="18" height="18" fill={color} />
                      <text
                        x={x + 9}
                        y={y - 7}
                        fontFamily="var(--font-jetbrains-mono)"
                        fontSize="12"
                        fontWeight="700"
                        fill="hsl(220 14% 5%)"
                        textAnchor="middle"
                      >
                        {d.defectClass}
                      </text>
                      {/* confidence bottom-right */}
                      <rect x={x + w - 40} y={y + h - 14} width="40" height="14" fill="hsl(220 11% 13% / 0.9)" />
                      <text
                        x={x + w - 4}
                        y={y + h - 3}
                        fontFamily="var(--font-jetbrains-mono)"
                        fontSize="10"
                        fill="hsl(220 10% 95%)"
                        textAnchor="end"
                      >
                        {d.confidence.toFixed(2)}
                      </text>
                    </g>
                  );
                })}
                {scanning && (
                  <rect
                    x="0"
                    y="0"
                    width="1000"
                    height="4"
                    fill="url(#scanGrad)"
                    style={{ animation: 'scanLine 1.2s cubic-bezier(0.2,0,0,1) forwards' }}
                  />
                )}
                <defs>
                  <linearGradient id="scanGrad" x1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="hsl(24 95% 55%)" stopOpacity="0" />
                    <stop offset="0.5" stopColor="hsl(24 95% 55%)" stopOpacity="0.8" />
                    <stop offset="1" stopColor="hsl(24 95% 55%)" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
              <style>{`@keyframes scanLine { 0% { transform: translateY(0); } 100% { transform: translateY(600px); } }`}</style>
            </div>

            <div className="rounded-lg border border-border bg-bg-elevated p-4">
              <h3 className="label-caps mb-2 text-fg-subtle">{t('detectedDefects')}</h3>
              {detail.defects.length === 0 ? (
                <p className="text-xs text-fg-subtle">{t('noDefects')}</p>
              ) : (
                <ul className="space-y-2">
                  {detail.defects.map((d, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-3 rounded-sm border border-border-subtle bg-bg-sunken px-3 py-2"
                    >
                      <div className="flex items-center gap-3">
                        <ScanSearch className="h-4 w-4 text-fg-muted" />
                        <SeverityChip severity={d.defectClass} showLabel />
                        <span className="text-xs text-fg-primary">{d.label}</span>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-fg-muted">
                        {(d.confidence * 100).toFixed(1)}%
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
