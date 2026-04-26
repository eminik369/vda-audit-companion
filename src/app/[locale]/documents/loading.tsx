import { Skeleton } from '@/components/ui/Skeleton';

export default function DocumentsLoading() {
  return (
    <section className="flex h-full flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <Skeleton w="8rem" />
        <Skeleton w="18rem" h="28px" />
        <Skeleton w="28rem" />
      </div>
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-7 flex flex-col gap-4">
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} h="96px" />
            ))}
          </div>
          <Skeleton h="520px" />
        </div>
        <div className="col-span-5">
          <Skeleton h="600px" />
        </div>
      </div>
    </section>
  );
}
