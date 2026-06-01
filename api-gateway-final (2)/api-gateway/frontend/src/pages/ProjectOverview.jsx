import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProject, getAnalytics, generateApiKey, deleteApiKey } from '../api/projects';
import { Activity, Key, ChevronRight, TrendingUp, CheckCircle, XCircle, Clock, Copy, Plus, Trash2, RefreshCw } from 'lucide-react';

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="p-1.5 hover:bg-slate-700 rounded transition-colors" title="Copy">
      {copied
        ? <CheckCircle className="w-3.5 h-3.5 text-green-400" />
        : <Copy className="w-3.5 h-3.5 text-slate-400" />}
    </button>
  );
}

export default function ProjectOverview() {
  const { orgId, pid } = useParams();
  const [project, setProject] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingKey, setGeneratingKey] = useState(false);
  const [showNewKeyForm, setShowNewKeyForm] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [keyError, setKeyError] = useState('');

  const load = () => {
    Promise.all([getProject(pid), getAnalytics(pid, '24h')])
      .then(([p, a]) => { setProject(p); setAnalytics(a); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [pid]);

  const handleGenerateKey = async () => {
    if (!newKeyName.trim()) return;
    setGeneratingKey(true);
    setKeyError('');
    try {
      await generateApiKey(pid, { name: newKeyName });
      setNewKeyName('');
      setShowNewKeyForm(false);
      load();
    } catch (err) {
      setKeyError(err.response?.data?.error || err.message || 'Failed to create API key');
    } finally {
      setGeneratingKey(false);
    }
  };

  const handleDeleteKey = async (keyId) => {
    if (!confirm('Delete this API key?')) return;
    try {
      await deleteApiKey(pid, keyId);
      load();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <div className="p-8">
      <div className="h-8 bg-slate-800 rounded w-48 animate-pulse mb-8" />
      <div className="grid grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-28 bg-slate-800 rounded-xl animate-pulse" />)}
      </div>
    </div>
  );

  const summary = analytics?.summary || {};
  const apiKeys = project?.apiKeys || [];

  return (
    <div className="p-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
        <Link to="/dashboard" className="hover:text-slate-300">Dashboard</Link>
        <ChevronRight className="w-3 h-3" />
        <Link to={`/org/${orgId}`} className="hover:text-slate-300">{project?.org?.name || 'Org'}</Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-slate-300">{project?.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">{project?.name}</h1>
          <code className="text-sm text-cyan-400 bg-cyan-400/10 px-2 py-1 rounded mt-2 inline-block">{project?.basePrefix}</code>
        </div>
        <div className="flex gap-3">
          <Link to={`/project/${pid}/routes`} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors">
            Manage Routes
          </Link>
          <Link to={`/project/${pid}/analytics`} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition-colors">
            <Activity className="w-4 h-4" /> Analytics
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Requests', value: summary.total || 0, icon: Activity, color: 'text-violet-400', bg: 'bg-violet-500/10' },
          { label: 'Success Rate', value: `${summary.successRate || 0}%`, icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
          { label: 'Error Rate', value: `${summary.total ? Math.round(((summary.errors || 0) / summary.total) * 100) : 0}%`, icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
          { label: 'Avg Latency', value: `${summary.avgLatency || 0}ms`, icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-slate-500 uppercase tracking-wider">{label}</span>
              <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`w-3.5 h-3.5 ${color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-slate-500 mt-1">Last 24 hours</p>
          </div>
        ))}
      </div>

      {/* API Keys & Gateway URLs */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-violet-400" />
            <h2 className="font-semibold text-white">API Keys & Gateway URLs</h2>
          </div>
          <button
            onClick={() => setShowNewKeyForm(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors"
          >
            <Plus className="w-3 h-3" /> New Key
          </button>
        </div>

        {/* New key form */}
        {showNewKeyForm && (
          <div className="flex flex-col gap-2 mb-4 p-3 bg-slate-800 rounded-lg">
            <div className="flex gap-2">
              <input
                className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-violet-500"
                placeholder="Key name (e.g. Production)"
                value={newKeyName}
                onChange={e => setNewKeyName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleGenerateKey()}
                autoFocus
              />
              <button
                onClick={handleGenerateKey}
                disabled={generatingKey || !newKeyName.trim()}
                className="px-3 py-2 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-lg disabled:opacity-50 transition-colors"
              >
                {generatingKey ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Create'}
              </button>
              <button
                onClick={() => { setShowNewKeyForm(false); setNewKeyName(''); setKeyError(''); }}
                className="px-3 py-2 text-sm text-slate-300 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
              >Cancel</button>
            </div>
            {keyError && <p className="text-xs text-red-400 px-1">{keyError}</p>}
          </div>
        )}

        {apiKeys.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6">No API keys yet. Create one to start using the gateway.</p>
        ) : (
          <div className="space-y-3">
            {apiKeys.map(k => (
              <div key={k.id} className="border border-slate-700 rounded-xl p-4">
                {/* Key name + actions */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-200">{k.name}</span>
                    {k.lastUsed && <span className="text-xs text-slate-500">Last used: {new Date(k.lastUsed).toLocaleDateString()}</span>}
                  </div>
                  <button onClick={() => handleDeleteKey(k.id)} className="p-1.5 hover:bg-red-500/10 rounded text-slate-500 hover:text-red-400 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* API Key */}
                <div className="mb-2">
                  <p className="text-xs text-slate-500 mb-1">API Key</p>
                  <div className="flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-2">
                    <code className="text-xs text-violet-300 flex-1 truncate">{k.key}</code>
                    <CopyButton text={k.key} />
                  </div>
                </div>

                {/* Gateway Base URL */}
                <div className="mb-2">
                  <p className="text-xs text-slate-500 mb-1">Gateway Base URL</p>
                  <div className="flex items-center gap-2 bg-slate-800 rounded-lg px-3 py-2">
                    <code className="text-xs text-cyan-300 flex-1 truncate">
                      {`http://localhost:4000/gateway/${k.key}`}
                    </code>
                    <CopyButton text={`http://localhost:4000/gateway/${k.key}`} />
                  </div>
                </div>

                {/* Example route URLs */}
                {project?.routes?.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Example Route URLs</p>
                    <div className="space-y-1">
                      {project.routes.slice(0, 100).map(r => {
                        const url = `http://localhost:4000/gateway/${k.key}${r.path}`;
                        return (
                          <div key={r.id} className="flex items-center gap-2 bg-slate-800/50 rounded-lg px-3 py-1.5">
                            <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${
                              r.method === 'GET' ? 'text-green-400 bg-green-400/10' :
                              r.method === 'POST' ? 'text-blue-400 bg-blue-400/10' :
                              r.method === 'PUT' ? 'text-yellow-400 bg-yellow-400/10' :
                              'text-red-400 bg-red-400/10'
                            }`}>{r.method}</span>
                            <code className="text-xs text-slate-300 flex-1 truncate">{url}</code>
                            <CopyButton text={url} />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { to: `/project/${pid}/routes`, label: 'Routes', desc: `${project?._count?.routes || 0} configured`, color: 'text-violet-400' },
          { to: `/project/${pid}/analytics`, label: 'Analytics', desc: 'View charts & metrics', color: 'text-cyan-400' },
          { to: `/project/${pid}/logs`, label: 'Request Logs', desc: `${project?._count?.logs || 0} total requests`, color: 'text-green-400' },
        ].map(({ to, label, desc, color }) => (
          <Link key={to} to={to} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-violet-500/40 transition-all group flex items-center gap-4">
            <div className="flex-1">
              <p className={`font-medium ${color}`}>{label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400" />
          </Link>
        ))}
      </div>
    </div>
  );
}
