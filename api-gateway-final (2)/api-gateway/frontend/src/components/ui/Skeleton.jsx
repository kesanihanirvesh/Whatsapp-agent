export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse bg-slate-800 rounded ${className}`} />;
}

export function CardSkeleton() {
  return (
    <div className="glass rounded-xl border border-slate-700/50 p-5 space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-3 w-full" />
    </div>
  );
}
