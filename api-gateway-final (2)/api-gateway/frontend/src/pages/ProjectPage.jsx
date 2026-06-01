import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { projectsApi } from '../api';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  HEALTHY: { cls: 'badge-green', dot: 'bg-emerald-400', label: 'Healthy' },
  DEGRADED: { cls: 'badge-yellow', dot: 'bg-amber-400', label: 'Degraded' },
  DOWN: { cls: 'badge-red', dot: 'bg-red-400', label: 'Down' },
  UNKNOWN: { cls: 'badge-gray', dot: 'bg-slate-400', label: 'Unknown' },
};

const METHOD_COLORS = { GET: 'text-emerald-400', POST: 'text-blue-400', PUT: 'text-amber-400', DELETE: 'text-red-400', PATCH: 'text-violet-400', ALL: 'text-slate-400' };

export default function ProjectPage() {
  const { orgId, projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [createdKey, setCreatedKey] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { load(); }, [projectId]);

  async function load() {
    try { const r = await projectsApi.get(projectId); setProject(r.data.data); }
    catch { toast.error('Failed to load project'); navigate(`/org/${orgId}`); }
    finally { setLoading(false); }
  }

  async function createKey() {
    try {
      const r = await projectsApi.createApiKey(projectId, { name: keyName || 'Default' });
      setCreatedKey(r.data.data);
      setKeyName('');
      load();
    } catch (err) { toast.error(err.response?.data?.error?.message || 'Failed'); }
  }

  async function deleteKey(keyId) {
    try { await projectsApi.deleteApiKey(projectId, keyId); toast.success('API key deleted'); load(); }
    catch { toast.error('Failed to delete key'); }
  }

  if (loading) return <div className="p-8 space-y-4"><div className="h-8 w-64 skeleton" /><div className="grid grid-cols-4 gap-4">{[1,2,3,4].map(i => <div key={i} className="card h-24 skeleton" />)}</div></div>;

  const routes = project?.routes || [];
  const healthCounts = routes.reduce((a, r) => { a[r.healthStatus] = (a[r.healthStatus] || 0) + 1; return a; }, {});

  return (
    <div className="p-8">
      {/* API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-md">
            {createdKey ? (
              <>
                <h3 className="text-lg font-semibold mb-2">API Key Created</h3>
                <p className="text-sm text-slate-400 mb-4">Copy this key now — it won't be shown again.</p>
                <div className="bg-slate-800 rounded-lg p-3 font-mono text-xs text-emerald-400 break-all mb-4">{createdKey.key}</div>
                <button className="btn-primary w-full justify-center" onClick={() => { navigator.clipboard.writeText(createdKey.key); toast.success('Copied!'); }}>Copy to Clipboard</button>
                <button className="btn-ghost w-full justify-center mt-2" onClick={() => { setShowKeyModal(false); setCreatedKey(null); }}>Close</button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold mb-4">Create API Key</h3>
                <div className="space-y-4">
                  <div><label className="label">Key Name</label><input className="input" placeholder="Production Key" value={keyName} onChange={e => setKeyName(e.target.value)} /></div>
                  <div className="flex gap-3">
                    <button className="btn-secondary flex-1 justify-center" onClick={() => setShowKeyModal(false)}>Cancel</button>
                    <button className="btn-primary flex-1 justify-center" onClick={createKey}>Create</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Breadcrumb + Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
            <Link to="/dashboard" className="hover:text-slate-300">Organizations</Link>
            <span>/</span>
            <Link to={`/org/${orgId}`} className="hover:text-slate-300">Projects</Link>
            <span>/</span>
            <span className="text-slate-300">{project?.name}</span>
          </div>
          <h1 className="text-2xl font-semibold">{project?.name}</h1>
          {project?.description && <p className="text-slate-500 text-sm mt-1">{project.description}</p>}
        </div>
        <div className="flex gap-3">
          <Link to={`/project/${projectId}/routes`} className="btn-primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M12 4.5v15m7.5-7.5h-15" /></svg>
            Manage Routes
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card p-4"><p className="text-xs text-slate-500 mb-1">Routes</p><p className="text-2xl font-semibold">{routes.length}</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500 mb-1">Healthy</p><p className="text-2xl font-semibold text-emerald-400">{healthCounts.HEALTHY || 0}</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500 mb-1">Degraded</p><p className="text-2xl font-semibold text-amber-400">{healthCounts.DEGRADED || 0}</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500 mb-1">Down</p><p className="text-2xl font-semibold text-red-400">{healthCounts.DOWN || 0}</p></div>
      </div>

      {/* Quick nav */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { to: `/project/${projectId}/routes`, label: 'Route Manager', desc: 'Add, edit, and reorder proxy routes', icon: 'M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5' },
          { to: `/project/${projectId}/analytics`, label: 'Analytics', desc: 'Request volume, latency, and errors', icon: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z' },
          { to: `/project/${projectId}/logs`, label: 'Request Logs', desc: 'Live feed of proxied requests', icon: 'M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z' },
        ].map(item => (
          <Link key={item.to} to={item.to} className="card p-5 hover:border-violet-600/40 transition-colors group">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6 text-violet-400 mb-3">
              <path d={item.icon} />
            </svg>
            <h3 className="font-medium text-slate-200 group-hover:text-white mb-1">{item.label}</h3>
            <p className="text-xs text-slate-500">{item.desc}</p>
          </Link>
        ))}
      </div>

      {/* Routes list preview */}
      <div className="card">
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <h2 className="font-medium text-slate-200">Routes</h2>
          <Link to={`/project/${projectId}/routes`} className="text-xs text-violet-400 hover:text-violet-300">View all →</Link>
        </div>
        {routes.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No routes configured yet</div>
        ) : (
          <div className="divide-y divide-slate-800">
            {routes.slice(0, 5).map(route => {
              const s = STATUS_CONFIG[route.healthStatus] || STATUS_CONFIG.UNKNOWN;
              return (
                <div key={route.id} className="flex items-center gap-4 px-4 py-3">
                  <span className={`font-mono text-xs font-semibold ${METHOD_COLORS[route.method]}`}>{route.method}</span>
                  <span className="font-mono text-sm text-slate-300 flex-1">{route.path}</span>
                  <span className="text-xs text-slate-500 truncate max-w-48">{route.targetUrl}</span>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                    <span className="text-xs text-slate-400">{s.label}</span>
                  </div>
                  <span className={route.enabled ? 'badge-green' : 'badge-gray'}>{route.enabled ? 'Active' : 'Disabled'}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* API Keys */}
      <div className="card mt-6">
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <h2 className="font-medium text-slate-200">API Keys</h2>
          <button className="btn-secondary text-xs py-1.5 px-3" onClick={() => setShowKeyModal(true)}>Generate Key</button>
        </div>
        {project?.apiKeys?.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No API keys generated</div>
        ) : (
          <div className="divide-y divide-slate-800">
            {project?.apiKeys?.map(key => (
              <div key={key.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-300">{key.name}</p>
                  <p className="text-xs text-slate-500">{key.lastUsed ? `Last used ${new Date(key.lastUsed).toLocaleDateString()}` : 'Never used'}</p>
                </div>
                <button onClick={() => deleteKey(key.id)} className="text-xs text-slate-500 hover:text-red-400 transition-colors">Revoke</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
