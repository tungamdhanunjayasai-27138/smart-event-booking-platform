function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-2xl bg-white/10 ${className}`} />;
}

export function EventCardSkeleton() {
  return (
    <div className="premium-card overflow-hidden">
      <Skeleton className="h-56 rounded-none" />
      <div className="space-y-4 p-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

export default Skeleton;
