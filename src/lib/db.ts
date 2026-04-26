import { PrismaClient } from '@prisma/client';

// Singleton PrismaClient. In development, Next.js hot-reload would otherwise
// spawn a new client per reload and exhaust connection limits. We pin it on
// globalThis so the same instance is reused across HMR cycles.

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const db: PrismaClient =
  globalThis.__prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'warn', 'error']
        : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = db;
}

// Convenience alias to match community conventions.
export const prisma = db;

export default db;
