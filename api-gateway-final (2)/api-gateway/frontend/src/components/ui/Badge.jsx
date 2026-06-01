const variants = {
  healthy: 'bg-green-500/20 text-green-400 border-green-500/30',
  degraded: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  down: 'bg-red-500/20 text-red-400 border-red-500/30',
  unknown: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  active: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  GET: 'bg-green-500/20 text-green-400 border-green-500/30',
  POST: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  PUT: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  DELETE: 'bg-red-500/20 text-red-400 border-red-500/30',
  PATCH: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  OPTIONS: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  HEAD: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
};

export default function Badge({ label, variant = 'active', className = '' }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${variants[variant] || variants.active} ${className}`}>
      {label}
    </span>
  );
}
