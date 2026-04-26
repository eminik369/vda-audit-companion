import 'server-only';

/**
 * Shared helpers for the deterministic AI stubs. None of these call
 * external services: every score/vector/delay is a pure function of
 * DB state so demos are repeatable across runs.
 */

import { createHash } from 'node:crypto';

/** Mulberry32 PRNG — tiny, deterministic, adequate for demo noise. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return function rng() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashToInt(input: string): number {
  const hex = createHash('sha256').update(input).digest('hex').slice(0, 8);
  return Number.parseInt(hex, 16) >>> 0;
}

/**
 * Await a deterministic "thinking time" so the UI can show a spinner
 * without breaking determinism. The delay is a pure function of the
 * seed so the same input yields the same delay.
 */
export async function simulateDelay(
  seed: string,
  minMs: number,
  maxMs: number,
): Promise<void> {
  const rng = mulberry32(hashToInt(seed));
  const ms = Math.round(minMs + rng() * (maxMs - minMs));
  await new Promise((resolve) => setTimeout(resolve, ms));
}

/** Case-insensitive token split + stop-word trim for keyword scoring. */
const STOP = new Set([
  'a',
  'an',
  'and',
  'of',
  'the',
  'to',
  'in',
  'on',
  'for',
  'with',
  'is',
  'are',
  'il',
  'lo',
  'la',
  'i',
  'gli',
  'le',
  'un',
  'una',
  'di',
  'da',
  'che',
  'e',
  'o',
  'su',
  'per',
  'con',
  'al',
  'alla',
  'dei',
  'del',
  'dello',
  'delle',
  'degli',
]);

export function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9àèéìòù §\-]/gi, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

/**
 * Very small keyword-based bag-of-words scorer. Returns the number of
 * distinct query tokens present in the text, plus a fraction for
 * duplicated terms — enough signal for RAG demos without embeddings.
 */
export function bowScore(queryTokens: string[], text: string): number {
  if (queryTokens.length === 0) return 0;
  const lower = text.toLowerCase();
  let score = 0;
  const seen = new Set<string>();
  for (const tok of queryTokens) {
    if (!lower.includes(tok)) continue;
    if (seen.has(tok)) {
      score += 0.25;
      continue;
    }
    seen.add(tok);
    score += 1;
    // Diminishing bonus for repeated hits
    const re = new RegExp(escapeRegex(tok), 'gi');
    const count = (lower.match(re) ?? []).length;
    if (count > 1) score += Math.min(1, (count - 1) * 0.1);
  }
  return score / Math.max(queryTokens.length, 1);
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    const out = JSON.parse(raw);
    return (out as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
