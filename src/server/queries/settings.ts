import 'server-only';

import { getCurrentUser as authCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function getCurrentUser() {
  const user = await authCurrentUser();
  return user;
}

export interface PlantSummary {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
  sitesCount: number;
}

export async function getPlants(): Promise<PlantSummary[]> {
  try {
    const rows = await prisma.plant.findMany({
      orderBy: { code: 'asc' },
      include: { _count: { select: { sites: true } } },
    });
    return rows.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      city: p.city,
      country: p.country,
      sitesCount: p._count.sites,
    }));
  } catch {
    return [];
  }
}

/**
 * Demo-only: static list of the "integrations" the sidebar exposes.
 * Actual wiring is not part of this project. Backed by nothing in the DB.
 */
export interface IntegrationEntry {
  id: string;
  name: string;
  type: 'MES' | 'QMS' | 'ERP' | 'DMS' | 'VISION' | 'CAQ';
  enabled: boolean;
  description: string;
  lastSyncAt: string | null;
}

export async function getIntegrations(): Promise<IntegrationEntry[]> {
  const now = new Date();
  const iso = (hoursAgo: number) =>
    new Date(now.getTime() - hoursAgo * 60 * 60 * 1000).toISOString();
  return [
    {
      id: 'mes-wob',
      name: 'MES Wolfsburg (WOB)',
      type: 'MES',
      enabled: true,
      description: 'Line-04 process telemetry + lot assembly events.',
      lastSyncAt: iso(1),
    },
    {
      id: 'qms-central',
      name: 'QMS Hub (central)',
      type: 'QMS',
      enabled: true,
      description: 'Findings/NC/CAPA mirror to the group QMS.',
      lastSyncAt: iso(3),
    },
    {
      id: 'erp-sap',
      name: 'SAP S/4HANA',
      type: 'ERP',
      enabled: true,
      description: 'Part master + supplier master sync.',
      lastSyncAt: iso(6),
    },
    {
      id: 'dms-opentext',
      name: 'OpenText DMS',
      type: 'DMS',
      enabled: false,
      description: 'Document versions mirror — disabled until auth reset.',
      lastSyncAt: null,
    },
    {
      id: 'vision-cognex',
      name: 'Cognex Vision EOL',
      type: 'VISION',
      enabled: true,
      description: 'EOL vision station stream.',
      lastSyncAt: iso(2),
    },
    {
      id: 'caq-babtec',
      name: 'Babtec CAQ',
      type: 'CAQ',
      enabled: false,
      description: 'SPC characteristics exchange.',
      lastSyncAt: null,
    },
  ];
}
