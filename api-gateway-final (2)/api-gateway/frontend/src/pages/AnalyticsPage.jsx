import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/client';

const PERIODS = [{ value: '24h', label: '24h' }, { value: '7d', label: '7d' }, { value: '30d', label: '30d' }];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-xs">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

export default function AnalyticsPage() {
  const { id: projectId } = useParams();
  const [period, setPeriod] = useState('24h');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/projects/${projectId}/analytics`, { params: { period } })
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [projectId, period]);

  const s = data?.summary || {};

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">Analytics</h1>
          <p className="text-slate-500 text-sm mt-1">Traffic and performance metrics</p>
        </div>
        <div className="flex gap-1 bg-slate-900 border border-slate-700 rounded-lg p-1">
          {PERIODS.map(p => (
            <button key={p.value} onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${period === p.value ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Requests', value: s.total || 0 },
          { label: 'Success Rate', value: `${s.successRate || 0}%` },
          { label: 'Error Rate', value: s.total ? `${Math.round(((s.errors||0)/s.total)*100)}%` : '0%' },
          { label: 'Avg Latency', value: `${s.avgLatency || 0}ms` },
        ].map(({ label, value }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <p className="text-xs text-slate-500 mb-2">{label}</p>
            {loading ? <div className="h-7 w-20 bg-slate-800 rounded animate-pulse" /> : <p className="text-2xl font-bold text-white">{value}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="font-semibold text-slate-300 mb-4">Requests Over Time</h3>
          {loading ? <div className="h-48 bg-slate-800 rounded animate-pulse" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data?.timeline || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={v => v.slice(11)} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="requests" stroke="#7c3aed" strokeWidth={2} dot={false} name="Requests" />
                <Line type="monotone" dataKey="errors" stroke="#ef4444" strokeWidth={2} dot={false} name="Errors" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="font-semibold text-slate-300 mb-4">Requests by Route</h3>
          {loading ? <div className="h-48 bg-slate-800 rounded animate-pulse" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={(data?.byRoute || []).slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="route" tick={{ fontSize: 9, fill: '#64748b' }} tickFormatter={v => v.slice(0, 15)} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#7c3aed" radius={[3,3,0,0]} name="Count" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h3 className="font-semibold text-slate-300 mb-4">Slowest Routes</h3>
        {loading ? <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-10 bg-slate-800 rounded animate-pulse" />)}</div> : (
          <div className="space-y-2">
            {(data?.slowestRoutes || []).map((r, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                <code className="text-xs text-slate-300 truncate flex-1 mr-4">{r.route}</code>
                <div className="text-right shrink-0">
                  <p className={`text-sm font-medium ${r.avgLatency > 1000 ? 'text-red-400' : r.avgLatency > 500 ? 'text-yellow-400' : 'text-green-400'}`}>{r.avgLatency}ms</p>
                  <p className="text-xs text-slate-500">{r.count} req</p>
                </div>
              </div>
            ))}
            {(!data?.slowestRoutes || data.slowestRoutes.length === 0) && (
              <p className="text-sm text-slate-500 text-center py-8">No data for this period</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
