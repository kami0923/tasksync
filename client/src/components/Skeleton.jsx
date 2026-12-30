// A grey shape shown while real data is loading
export default function Skeleton({ className = 'h-64' }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-2xl bg-slate-200 ${className}`} />;
}
