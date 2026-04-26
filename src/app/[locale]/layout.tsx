import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { ToastProvider } from '@/components/ui/ToastProvider';

const SUPPORTED_LOCALES = ['it', 'en'] as const;
type Locale = (typeof SUPPORTED_LOCALES)[number];

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!SUPPORTED_LOCALES.includes(locale as Locale)) {
    notFound();
  }

  // Opt into static rendering for this locale.
  try {
    setRequestLocale(locale);
  } catch {
    /* next-intl may noop during some lifecycles; safe to ignore. */
  }

  // Messages are loaded by Agent 3's i18n/request.ts config. This layout
  // merely forwards them to the client provider so every sub-page, server
  // or client, can call useTranslations / getTranslations transparently.
  let messages: Awaited<ReturnType<typeof getMessages>> = {};
  try {
    messages = await getMessages();
  } catch {
    // Until Agent 3 wires src/i18n/request.ts + messages/{it,en}.json,
    // this swallow prevents the build from exploding on cold-start.
    messages = {};
  }

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ToastProvider>
        <AppShell locale={locale}>{children}</AppShell>
      </ToastProvider>
    </NextIntlClientProvider>
  );
}
