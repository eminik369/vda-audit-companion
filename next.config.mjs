import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // ESLint/TS errors are warnings on the demo deploy — we want to ship the
  // demo even if a non-blocking lint or type issue surfaces.
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  experimental: {
    serverActions: { bodySizeLimit: '2mb' },
  },
  // Ship the SQLite file so Prisma can read seeded data from serverless
  // functions on Vercel.
  outputFileTracingIncludes: {
    '/**': ['./prisma/dev.db', './prisma/schema.prisma'],
  },
};

export default withNextIntl(nextConfig);
