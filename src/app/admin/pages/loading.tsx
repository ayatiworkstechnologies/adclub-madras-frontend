import { LoadingRegion, Skeleton } from '@/components/admin/ui/Skeleton';

export default function PagesLoading() {
  return (
    <LoadingRegion label="Loading" className="space-y-6">
      <Skeleton className="h-12 w-64 max-w-full" />
      <div className="space-y-5 border-2 border-ink/25 bg-white p-5">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-2/3" />
      </div>
    </LoadingRegion>
  );
}
