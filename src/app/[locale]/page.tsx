import { redirect } from 'next/navigation';

interface LocaleIndexPageProps {
  params: Promise<{ locale: string }>;
}

// Temporary redirect until Agent 8 wires the Dashboard. The locale root
// always lands on /dashboard so breadcrumbs + sidebar default to the
// operational landing surface.
export default async function LocaleIndexPage({
  params,
}: LocaleIndexPageProps) {
  const { locale } = await params;
  redirect(`/${locale}/dashboard`);
}
