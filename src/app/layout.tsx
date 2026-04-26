import type { Metadata, Viewport } from 'next';
import { Geist, IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google';
import { getLocale, getTranslations } from 'next-intl/server';
import { cn } from '@/lib/cn';
import './globals.css';

const geist = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-geist',
  display: 'swap',
});

const plex = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  let locale = 'it';
  try {
    locale = await getLocale();
  } catch {
    /* falls back to default */
  }
  const isEn = locale === 'en';
  const description = isEn
    ? 'Operations console for VDA 6.5 audits, non-conformity management, 8D and AI-driven quality control.'
    : 'Console operativa per audit VDA 6.5, gestione non conformità, 8D e controllo qualità basato su AI.';
  const keywords = isEn
    ? [
        'VDA 6.5',
        'IATF 16949',
        'quality audit',
        'non-conformity',
        '8D',
        'CAPA',
        'RCA',
        'visual inspection',
        'anomaly detection',
        'traceability',
        'CSR',
      ]
    : [
        'VDA 6.5',
        'IATF 16949',
        'quality audit',
        'non conformità',
        '8D',
        'CAPA',
        'RCA',
        'ispezione visiva',
        'anomaly detection',
        'traceability',
        'CSR',
      ];
  return {
    title: {
      default: 'AI Quality & Audit Companion',
      template: '%s · AI Quality & Audit Companion',
    },
    description,
    applicationName: 'AI Quality & Audit Companion',
    authors: [{ name: 'Quality Engineering' }],
    keywords,
    robots: { index: false, follow: false },
    formatDetection: { email: false, telephone: false, address: false },
  };
}

export const viewport: Viewport = {
  themeColor: '#111418',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let locale = 'it';
  try {
    locale = await getLocale();
  } catch {
    /* defaults */
  }
  return (
    <html
      lang={locale}
      className={cn(geist.variable, plex.variable, mono.variable, 'dark')}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-bg-base font-sans text-fg-primary antialiased">
        {children}
      </body>
    </html>
  );
}
