import 'server-only';

import { createHash, createHmac } from 'node:crypto';

/**
 * Sort object keys recursively so that `JSON.stringify` yields a
 * byte-stable representation. Required for audit-grade hashing of
 * AuditPackage manifests and Evidence payloads (signer needs to get
 * the same hex back every time).
 */
export function canonicalJson(value: unknown): string {
  const stable = stabilize(value);
  return JSON.stringify(stable);
}

function stabilize(value: unknown): unknown {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(stabilize);
  const record = value as Record<string, unknown>;
  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(record).sort()) {
    sorted[key] = stabilize(record[key]);
  }
  return sorted;
}

/**
 * SHA-256 of a string or arbitrary JSON-serialisable object (the latter
 * via `canonicalJson` so order-of-keys never changes the digest).
 */
export function sha256Hex(input: string | object): string {
  const text = typeof input === 'string' ? input : canonicalJson(input);
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

/**
 * HMAC-SHA256 using the demo signing secret. Real deployments should
 * rotate this through a KMS.
 */
export function hmacSha256Hex(
  input: string | object,
  secret?: string,
): string {
  const key = secret ?? process.env.SIGNING_KEY ?? 'DEMO_SECRET';
  const text = typeof input === 'string' ? input : canonicalJson(input);
  return createHmac('sha256', key).update(text, 'utf8').digest('hex');
}
