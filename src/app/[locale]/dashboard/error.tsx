'use client';

import { AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';
import { Button, EmptyState } from '@/components/ui';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[dashboard]', error);
  }, [error]);

  return (
    <section className="flex h-full flex-col items-center justify-center p-6">
      <EmptyState
        icon={<AlertTriangle />}
        title="Dashboard unavailable"
        description={error.message || 'Unexpected error while loading dashboard data.'}
        action={
          <Button variant="primary" onClick={reset}>
            Retry
          </Button>
        }
      />
    </section>
  );
}
