import { Skeleton } from '@/components/ui';

export default function DashboardLoading() {
  return (
    <section className="flex h-full flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <Skeleton variant="line" w="80px" />
        <Skeleton variant="line" w="260px" h="28px" />
        <Skeleton variant="line" w="360px" />
      </header>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-kpi-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg border border-border bg-bg-elevated p-4">
            <Skeleton variant="line" w="40%" />
            <div className="mt-3">
              <Skeleton variant="line" h="36px" w="70%" />
            </div>
            <div className="mt-2">
              <Skeleton variant="line" w="30%" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <Skeleton variant="block" />
          <Skeleton variant="block" />
        </div>
        <div className="flex flex-col gap-3 lg:col-span-4">
          <Skeleton variant="block" />
          <Skeleton variant="block" />
        </div>
      </div>
    </section>
  );
}
