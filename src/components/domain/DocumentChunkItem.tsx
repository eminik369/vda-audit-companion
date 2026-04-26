import { ClauseChip } from '@/components/ui/ClauseChip';
import { cn } from '@/lib/cn';

export interface DocumentChunkRow {
  id: string;
  sequence: number;
  text: string;
  tokens: number;
  pageFrom: number | null;
  pageTo: number | null;
  headingPath: string | null;
}

export interface DocumentChunkItemProps {
  chunk: DocumentChunkRow;
  /** Optional tokens to highlight in the snippet. */
  highlightTokens?: string[];
}

const CLAUSE_RE = /(?:iatf\s*\d[\d.]*|vda\s*6\.5(?:\s*§\s*\d[\d.]*)?|iso\s*\d+)/i;

/**
 * Single chunk row — sequence, heading path, text snippet with optional
 * keyword highlights, and any clause references extracted from heading/text.
 */
export function DocumentChunkItem({
  chunk,
  highlightTokens,
}: DocumentChunkItemProps) {
  const refs = findClauseRefs(chunk);
  const snippet =
    chunk.text.length > 400 ? `${chunk.text.slice(0, 400)}…` : chunk.text;
  return (
    <div className="flex flex-col gap-2 border-b border-border-subtle px-4 py-3 last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-10 items-center justify-center rounded-sm border border-border-subtle bg-bg-sunken font-mono text-2xs tabular-nums text-fg-muted">
            #{chunk.sequence}
          </span>
          {chunk.headingPath ? (
            <span className="truncate text-2xs font-medium text-fg-subtle">
              {chunk.headingPath}
            </span>
          ) : null}
        </div>
        <span className="font-mono text-2xs tabular-nums text-fg-faint">
          {chunk.tokens} tok
          {chunk.pageFrom !== null
            ? ` · p.${chunk.pageFrom}${
                chunk.pageTo && chunk.pageTo !== chunk.pageFrom
                  ? `–${chunk.pageTo}`
                  : ''
              }`
            : ''}
        </span>
      </div>
      <p
        className={cn(
          'whitespace-pre-wrap text-xs leading-relaxed text-fg-primary',
        )}
      >
        {highlight(snippet, highlightTokens ?? [])}
      </p>
      {refs.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {refs.map((r) => (
            <ClauseChip key={r} refText={r} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function findClauseRefs(chunk: DocumentChunkRow): string[] {
  const candidates = [chunk.headingPath ?? '', chunk.text.slice(0, 400)];
  const seen = new Set<string>();
  for (const c of candidates) {
    const match = c.match(CLAUSE_RE);
    if (match) {
      const ref = match[0].trim();
      if (!seen.has(ref)) seen.add(ref);
    }
  }
  return Array.from(seen);
}

function highlight(text: string, tokens: string[]): React.ReactNode {
  const clean = tokens.filter((t) => t.length > 1).map((t) => t.toLowerCase());
  if (clean.length === 0) return text;
  const pattern = new RegExp(`(${clean.map(escape).join('|')})`, 'gi');
  const parts = text.split(pattern);
  return parts.map((part, i) =>
    clean.includes(part.toLowerCase()) ? (
      <mark
        key={i}
        className="rounded-sm bg-accent/20 px-0.5 text-accent"
      >
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function escape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
