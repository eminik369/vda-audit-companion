import type { Metadata, Viewport } from 'next';
import { Geist, IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google';
import { cn } from '@/lib/cn';
import './globals.css';

// Display: Geist (headings, numerals, dense command UI labels)
const geist = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-geist',
  display: 'swap',
});

// Body: IBM Plex Sans (paragraphs, body copy, table cells)
const plex = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  display: 'swap',
});

// Mono: JetBrains Mono (IDs, hashes, timestamps, telemetry)
const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'AI Quality & Audit Companion',
    template: '%s · AI Quality & Audit Companion',
  },
  description:
    'Console operativa per audit VDA 6.5, gestione non conformità, 8D e controllo qualità basato su AI.',
  applicationName: 'AI Quality & Audit Companion',
  authors: [{ name: 'Quality Engineering' }],
  keywords: [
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
  ],
  robots: {
    index: false,
    follow: false,
  },
  formatDetection: {
    email: false,
    telephone: false,
    address: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#111418',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="it"
      className={cn(geist.variable, plex.variable, mono.variable, 'dark')}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-bg-base font-sans text-fg-primary antialiased">
        {children}
      </body>
    </html>
  );
}
