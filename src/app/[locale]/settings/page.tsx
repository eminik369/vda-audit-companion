import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  getCurrentUser,
  getPlants,
  getIntegrations,
} from '@/server/queries/settings';
import { LocaleSwitcher } from '@/components/ui/LocaleSwitcher';
import { StatusBadge, type StatusBadgeTone } from '@/components/ui/StatusBadge';
import { StencilDivider } from '@/components/ui/StencilDivider';
import { StandardsPanel } from '@/components/domain/StandardsPanel';
import { ToolGuide } from '@/components/ui';
import { Lock } from 'lucide-react';

export const metadata: Metadata = { title: 'Settings' };

function intTone(s: string): StatusBadgeTone {
  if (s === 'CONNECTED' || s === 'ACTIVE' || s === 'OK') return 'success';
  if (s === 'DEGRADED' || s === 'WARNING') return 'warning';
  if (s === 'DISCONNECTED' || s === 'ERROR' || s === 'OFFLINE') return 'danger';
  return 'neutral';
}

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'settings' });
  const [user, plants, integrations] = await Promise.all([
    getCurrentUser(),
    getPlants(),
    getIntegrations(),
  ]);

  return (
    <section className="flex min-h-full flex-col gap-6 p-6">
      <header>
        <h1 className="font-display text-2xl font-semibold text-fg-primary">
          {t('title')}
        </h1>
        <p className="text-sm text-fg-muted">{t('subtitle')}</p>
      </header>

      <ToolGuide
        pageTitle={{ it: 'Impostazioni · Profilo, Lingua, Integrazioni', en: 'Settings · Profile, Language, Integrations' }}
        whatItDoes={{
          it: 'Pannello amministratore: profilo utente, switch lingua IT/EN, lista stabilimenti, lista integrazioni esterne (MES, ERP, QMS, DMS, VISION, CAQ). Lo stato delle integrazioni è oggi MOCK: mostriamo un badge CONNECTED/DEGRADED/OFFLINE ma non testiamo davvero la connessione.',
          en: 'Admin panel: user profile, IT/EN language switch, plant list, external integration list (MES, ERP, QMS, DMS, VISION, CAQ). Integration status is currently MOCK: we render a CONNECTED/DEGRADED/OFFLINE badge but do not actually test connectivity.',
        }}
        inputs={{
          it: 'getCurrentUser(), getPlants(), getIntegrations() — letture DB con dati seedati.',
          en: 'getCurrentUser(), getPlants(), getIntegrations() — DB reads with seeded data.',
        }}
        buttons={{
          it: [
            'LocaleSwitcher → cambia URL locale (it ↔ en).',
            'Tema dark-only (lock visivo): non c\'è light theme.',
            'Click su una integrazione (futuro) → drawer con configurazione e test di connessione.',
          ],
          en: [
            'LocaleSwitcher → changes URL locale (it ↔ en).',
            'Dark-only theme (visual lock): no light theme.',
            'Click an integration (future) → drawer with config and connectivity test.',
          ],
        }}
        outputs={{
          it: 'Update profilo utente; cambio locale lato URL/cookie. Nessuna mutazione integrazioni oggi.',
          en: 'User profile update; URL/cookie locale change. No integration mutations today.',
        }}
        toMakeOperational={{
          it: [
            'Health check reali per ogni integrazione: ping endpoint con timeout, last successful sync timestamp.',
            'Pagina configurazione per ogni integrazione: URL endpoint, API key (in vault), mappature campi.',
            'Auth & RBAC: oggi singolo "Quality Engineer" — aggiungere ruoli (Auditor, Reviewer, Admin) e permission gating.',
            'Audit log delle modifiche settings (chi ha cambiato cosa quando) — tabella ActivityLog già presente, basta wire.',
          ],
          en: [
            'Real health checks per integration: ping endpoint with timeout, last-successful-sync timestamp.',
            'Configuration page per integration: endpoint URL, API key (in vault), field mappings.',
            'Auth & RBAC: today a single "Quality Engineer" role — add Auditor, Reviewer, Admin roles with permission gating.',
            'Audit log for settings changes (who changed what when) — ActivityLog table already exists, just wire it.',
          ],
        }}
        manualChecklist={[
          { it: 'Credenziali integrazioni in secret manager (Vercel Env / 1Password / AWS Secrets Manager).', en: 'Integration credentials in a secret manager (Vercel Env / 1Password / AWS Secrets Manager).' },
          { it: 'Ruoli e permessi RBAC mappati con HR/AD aziendale.', en: 'RBAC roles and permissions mapped to corporate HR/AD.' },
          { it: 'Backup DB schedulato (giornaliero, retention 30gg minimo).', en: 'DB backup scheduled (daily, 30-day retention minimum).' },
          { it: 'GDPR / data residency: scelta region Vercel coerente con policy aziendale.', en: 'GDPR / data residency: Vercel region selected per corporate policy.' },
        ]}
      />

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-6 space-y-4">
          <section className="rounded-lg border border-border bg-bg-elevated p-5">
            <h2 className="label-caps mb-3 text-fg-subtle">{t('profile.title')}</h2>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-sm border border-border bg-bg-surface font-display text-lg text-accent">
                {(user?.name ?? 'QA')
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div>
                <div className="font-display text-base text-fg-primary">
                  {user?.name ?? 'Quality Engineer'}
                </div>
                <div className="font-mono text-xs text-fg-muted">
                  {user?.email ?? 'quality@plant.it'}
                </div>
                <div className="label-caps-2xs mt-1 text-accent">
                  {user?.role ?? 'ADMIN'}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-border bg-bg-elevated p-5">
            <h2 className="label-caps mb-3 text-fg-subtle">{t('language.title')}</h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-fg-primary">{t('language.help')}</p>
                <p className="mt-1 text-xs text-fg-subtle">{t('language.note')}</p>
              </div>
              <LocaleSwitcher />
            </div>
          </section>

          <section className="rounded-lg border border-border bg-bg-elevated p-5">
            <h2 className="label-caps mb-3 text-fg-subtle">{t('appearance.title')}</h2>
            <div className="flex items-center gap-3 rounded-sm border border-border-subtle bg-bg-sunken p-3">
              <Lock className="h-4 w-4 text-fg-muted" />
              <div className="flex-1">
                <div className="text-sm text-fg-primary">{t('appearance.darkOnly')}</div>
                <div className="text-xs text-fg-subtle">
                  {t('appearance.darkOnlyReason')}
                </div>
              </div>
              <StatusBadge tone="success" label="DARK" />
            </div>
          </section>
        </div>

        <div className="col-span-6 space-y-4">
          <section className="rounded-lg border border-border bg-bg-elevated p-5">
            <h2 className="label-caps mb-3 text-fg-subtle">
              {t('integrations.title')}
            </h2>
            <ul className="space-y-2">
              {integrations.map((i: any) => (
                <li
                  key={i.id ?? i.name}
                  className="flex items-center justify-between rounded-sm border border-border-subtle bg-bg-sunken px-3 py-2"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display text-sm text-fg-primary">
                      {i.name ?? i.id}
                    </span>
                    {i.kind && (
                      <span className="font-mono text-2xs text-fg-muted">
                        {i.kind}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-2xs text-fg-muted">
                      {i.lastSync
                        ? new Date(i.lastSync).toISOString().slice(0, 16).replace('T', ' ')
                        : '—'}
                    </span>
                    <StatusBadge
                      tone={intTone(i.status ?? 'CONNECTED')}
                      label={i.status ?? 'CONNECTED'}
                    />
                  </div>
                </li>
              ))}
              {integrations.length === 0 && (
                <li className="text-xs text-fg-subtle">{t('empty')}</li>
              )}
            </ul>
          </section>

          <section className="rounded-lg border border-border bg-bg-elevated p-5">
            <h2 className="label-caps mb-3 text-fg-subtle">{t('plants.title')}</h2>
            <ul className="space-y-2">
              {plants.map((p: any) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-sm border border-border-subtle bg-bg-sunken px-3 py-2"
                >
                  <div>
                    <div className="font-display text-sm text-fg-primary">{p.name}</div>
                    <div className="font-mono text-xs text-fg-muted">
                      {p.code ?? p.id} · {p.country ?? ''}
                    </div>
                  </div>
                  <StatusBadge tone="info" label={p.status ?? 'ACTIVE'} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <StencilDivider label="REGULATORY FRAMEWORK" />

      <StandardsPanel locale={locale} />
    </section>
  );
}
