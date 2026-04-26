import 'server-only';

import { prisma } from './db';
import type { UserRole } from './enums';

/**
 * MOCK auth layer for the demo. Every call returns the seeded ADMIN
 * user as "current user" so that RSC pages and server actions can be
 * wired without a real auth provider.
 *
 * The seed (Agent 4) creates `admin@audit.local` / Andrea Becker. We
 * keep a process-wide in-memory cache so repeated lookups inside one
 * request are cheap.
 *
 * When migrating to NextAuth / Clerk, replace these helpers — every
 * call site already uses the typed `CurrentUser` shape.
 */

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  locale: 'it' | 'en';
  plantCode: string | null;
  department: string | null;
  certifications: string[];
}

const CACHE_KEY = '__AUDIT_AI_CURRENT_USER__';

declare global {
  // eslint-disable-next-line no-var
  var __AUDIT_AI_CURRENT_USER__: CurrentUser | null | undefined;
}

async function loadAdminFromDb(): Promise<CurrentUser | null> {
  try {
    const user =
      (await prisma.user.findFirst({ where: { role: 'ADMIN' } })) ??
      (await prisma.user.findFirst());
    if (!user) return null;
    return mapUser(user);
  } catch {
    // If the DB isn't seeded / migrations haven't run we degrade
    // gracefully to a synthetic demo user so frontend builds don't
    // explode before Agent 4 finishes seeding.
    return null;
  }
}

function mapUser(user: {
  id: string;
  email: string;
  name: string;
  role: string;
  locale: string;
  plantCode: string | null;
  department: string | null;
  certifications: string | null;
}): CurrentUser {
  let certs: string[] = [];
  if (user.certifications) {
    try {
      const parsed = JSON.parse(user.certifications);
      if (Array.isArray(parsed))
        certs = parsed.filter((x): x is string => typeof x === 'string');
    } catch {
      certs = [];
    }
  }
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: (user.role as UserRole) ?? 'ADMIN',
    locale: user.locale === 'en' ? 'en' : 'it',
    plantCode: user.plantCode,
    department: user.department,
    certifications: certs,
  };
}

const FALLBACK_USER: CurrentUser = {
  id: 'demo-admin',
  email: 'admin@audit.local',
  name: 'Andrea Becker',
  role: 'ADMIN',
  locale: 'it',
  plantCode: 'WOB',
  department: 'Quality',
  certifications: ['VDA6.5 Auditor', 'IATF Lead', 'ISO 19011'],
};

/** Returns the currently-authenticated user (demo: seeded ADMIN). */
export async function getCurrentUser(): Promise<CurrentUser> {
  if (globalThis[CACHE_KEY] !== undefined && globalThis[CACHE_KEY] !== null) {
    return globalThis[CACHE_KEY]!;
  }
  const fromDb = await loadAdminFromDb();
  const chosen = fromDb ?? FALLBACK_USER;
  globalThis[CACHE_KEY] = chosen;
  return chosen;
}

/**
 * Called from server actions to assert the caller has at least one of
 * the roles listed. Throws with a predictable code so callers can
 * translate the message into a `{ ok: false, error }` envelope.
 */
export async function requireRole(
  roles: UserRole | UserRole[],
): Promise<CurrentUser> {
  const user = await getCurrentUser();
  const list = Array.isArray(roles) ? roles : [roles];
  if (!list.includes(user.role)) {
    throw new AuthorizationError(
      `Role ${user.role} is not authorised; expected one of ${list.join(', ')}`,
    );
  }
  return user;
}

/** Best-effort "plant" resolution — uses the current user's plantCode. */
export async function getCurrentPlant(): Promise<string | null> {
  const user = await getCurrentUser();
  return user.plantCode;
}

export class AuthorizationError extends Error {
  readonly code = 'forbidden';
  constructor(message: string) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

/**
 * Demo-only: swap the cached "current user" to a different User.id.
 * This is what `impersonateUser` in admin actions calls under the hood
 * so the rest of the app reads the impersonated user naturally.
 */
export async function setCurrentUserForDemo(
  userId: string,
): Promise<CurrentUser | null> {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return null;
    const mapped = mapUser(user);
    globalThis[CACHE_KEY] = mapped;
    return mapped;
  } catch {
    return null;
  }
}

/** Clears the cached current user (used by smoke tests). */
export function clearCurrentUserCache(): void {
  globalThis[CACHE_KEY] = null;
}
