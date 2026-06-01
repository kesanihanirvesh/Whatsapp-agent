import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';

const statusColor = (code) => {
  if (code < 300) return 'text-emerald-400';
  if (code < 400) return 'text-blue-400';
  if (code < 500) return 'text-amber-400';
  return 'text-red-400';
};

const methodColor = (m) => ({
  GET: 'text-green-400 bg-green-400/10',
  POST: 'text-blue-400 bg-blue-400/10',
  PUT: 'text-yellow-400 bg-yellow-400/10',
  DELETE: 'text-red-400 bg-red-400/10',
  PATCH: 'text-purple-400 bg-purple-400/10',
}[m] || 'text-slate-400 bg-slate-400/10');

export default function LogsPage() {
  const { id: projectId } = useParams();
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const intervalRef = useRef(null);

  const fetchLogs = () => {
    api.get(`/projects/${projectId}/logs`, { params: { limit: 50 } })
      .then(r => { setLogs(r.data.logs || []); setTotal(r.data.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLogs(); }, [projectId]);

  useEffect(() => {
    if (live) intervalRef.current = setInterval(fetchLogs, 3000);
    else clearInterval(intervalRef.current);
    return () => clearInterval(intervalRef.current);
  }, [live]);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">Request Logs</h1>
          <p className="text-slate-500 text-sm mt-1">{total.toLocaleString()} total requests</p>
        </div>
        <div className="flex gap-3 items-center">
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={live} onChange={e => setLive(e.target.checked)} className="rounded border-slate-600 bg-slate-800 text-violet-600" />
            <span className={live ? 'text-green-400' : ''}>● Live</span>
          </label>
          <button onClick={fetchLogs} className="px-3 py-2 text-sm text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors">
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-slate-800/80 border-b border-slate-700 text-xs text-slate-500 uppercase tracking-wider">
          <div className="col-span-1">Method</div>
          <div className="col-span-4">Path</div>
          <div className="col-span-1">Status</div>
          <div className="col-span-2">Latency</div>
          <div className="col-span-3">Upstream</div>
          <div className="col-span-1">Time</div>
        </div>

        {loading ? (
          <div className="space-y-px">
            {[...Array(8)].map((_, i) => <div key={i} className="h-12 bg-slate-800/50 animate-pulse" />)}
          </div>
        ) : logs.length === 0 ? (
          <div className="p-16 text-center">
            <p className="text-slate-400">No requests logged yet</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/50 max-h-[600px] overflow-y-auto">
            {logs.map(log => (
              <div key={log.id} className="grid grid-cols-12 gap-2 px-4 py-2.5 hover:bg-slate-800/40 transition-colors text-xs font-mono">
                <div className="col-span-1 self-center">
                  <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${methodColor(log.method)}`}>{log.method}</span>
                </div>
                <div className="col-span-4 text-slate-300 truncate self-center">{log.path}</div>
                <div className={`col-span-1 font-bold self-center ${statusColor(log.statusCode)}`}>{log.statusCode}</div>
                <div className="col-span-2 self-center">
                  <span className={log.latency > 1000 ? 'text-red-400' : log.latency > 500 ? 'text-yellow-400' : 'text-green-400'}>
                    {log.latency}ms
                  </span>
                </div>
                <div className="col-span-3 text-slate-500 truncate self-center">{log.upstreamUrl}</div>
                <div className="col-span-1 text-slate-500 self-center">{new Date(log.createdAt).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
