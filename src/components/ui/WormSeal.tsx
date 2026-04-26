'use client';

import { useEffect, useId, useState } from 'react';
import { cn } from '@/lib/cn';

export interface WormSealProps {
  /** SHA-256 or similar digest; truncated to 16 chars in the seal. */
  hash: string;
  /** When the seal was applied. */
  signedAt: Date;
  /** Display name (or id) of the signer. */
  signedBy: string;
  /** Trigger the scale-in animation on mount. Default: false. */
  animate?: boolean;
  /** Outer diameter in px. Default 140. */
  size?: number;
  /** Optional CSS className. */
  className?: string;
}

function formatShortDate(d: Date): string {
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mi = String(d.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}Z`;
}

/**
 * WORM (Write-Once-Read-Many) cryptographic seal stamp. SVG circles with
 * arc-following text via <textPath>. A radial glow pulse ring surrounds the
 * seal. When `animate` is true, stamps in with a scale-down spring on mount.
 */
export function WormSeal({
  hash,
  signedAt,
  signedBy,
  animate = false,
  size = 140,
  className,
}: WormSealProps) {
  const id = useId();
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '-');
  const [visible, setVisible] = useState(!animate);
  const truncatedHash = hash.length > 16 ? `${hash.slice(0, 16)}\u2026` : hash;

  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setVisible(true), 30);
    return () => clearTimeout(t);
  }, [animate]);

  // SVG geometry.
  const cx = 100;
  const cy = 100;
  const rOuter = 88;
  const rMid = 76;
  const rInner = 58;

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`WORM seal ${truncatedHash}`}
    >
      {/* Outer glow pulse ring — separate DOM for animation layering */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 animate-worm-glow rounded-full"
        style={{
          background:
            'radial-gradient(closest-side, hsl(24 95% 55% / 0.22), transparent 70%)',
        }}
      />
      <svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        className={cn(
          'relative z-10 text-accent',
          visible ? 'opacity-100' : 'opacity-0',
          animate && 'animate-worm-stamp',
        )}
      >
        <defs>
          <path
            id={`arc-top-${safeId}`}
            d={`M ${cx - rMid} ${cy} A ${rMid} ${rMid} 0 0 1 ${cx + rMid} ${cy}`}
            fill="none"
          />
          <path
            id={`arc-bot-${safeId}`}
            d={`M ${cx - rMid} ${cy} A ${rMid} ${rMid} 0 0 0 ${cx + rMid} ${cy}`}
            fill="none"
          />
        </defs>
        {/* outer ring */}
        <circle
          cx={cx}
          cy={cy}
          r={rOuter}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          opacity={0.6}
        />
        {/* mid ring */}
        <circle
          cx={cx}
          cy={cy}
          r={rMid + 6}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          opacity={0.8}
        />
        {/* inner ring */}
        <circle
          cx={cx}
          cy={cy}
          r={rInner}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          opacity={0.6}
        />
        {/* tick marks */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const x1 = cx + Math.cos(angle) * (rOuter - 4);
          const y1 = cy + Math.sin(angle) * (rOuter - 4);
          const x2 = cx + Math.cos(angle) * rOuter;
          const y2 = cy + Math.sin(angle) * rOuter;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth={1}
              opacity={0.5}
            />
          );
        })}
        {/* top arc text */}
        <text
          fill="currentColor"
          fontFamily="var(--font-jetbrains-mono), monospace"
          fontSize="10"
          letterSpacing="2"
        >
          <textPath href={`#arc-top-${safeId}`} startOffset="50%" textAnchor="middle">
            WORM · SEALED
          </textPath>
        </text>
        {/* bottom arc text */}
        <text
          fill="currentColor"
          fontFamily="var(--font-jetbrains-mono), monospace"
          fontSize="9"
          letterSpacing="1.5"
          opacity={0.85}
        >
          <textPath href={`#arc-bot-${safeId}`} startOffset="50%" textAnchor="middle">
            {formatShortDate(signedAt)}
          </textPath>
        </text>
        {/* center stack */}
        <g textAnchor="middle" fontFamily="var(--font-jetbrains-mono), monospace">
          <text
            x={cx}
            y={cy - 6}
            fill="hsl(220 10% 95%)"
            fontSize="12"
            fontWeight={700}
            letterSpacing="1"
          >
            {truncatedHash.slice(0, 8)}
          </text>
          <text
            x={cx}
            y={cy + 8}
            fill="hsl(220 10% 95%)"
            fontSize="10"
            opacity={0.8}
            letterSpacing="1"
          >
            {truncatedHash.slice(8)}
          </text>
          <text
            x={cx}
            y={cy + 24}
            fill="hsl(220 8% 65%)"
            fontSize="8"
            letterSpacing="1.5"
          >
            {signedBy.toUpperCase()}
          </text>
        </g>
      </svg>
    </div>
  );
}
