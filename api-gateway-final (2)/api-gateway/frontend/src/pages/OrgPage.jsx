import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';

export default function OrgPage() {
  const { orgId } = useParams();
  const [org, setOrg] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', description: '', basePrefix: '/api/v1' });
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get(`/orgs/${orgId}`), api.get(`/orgs/${orgId}/projects`)])
      .then(([orgRes, projRes]) => {
        const orgData = orgRes.data;
        setOrg(Array.isArray(orgData) ? orgData[0] : (orgData.org || orgData.data || orgData));
        const projData = projRes.data;
        setProjects(Array.isArray(projData) ? projData : (projData.projects || projData.data || []));
      })
      .catch(() => navigate('/dashboard'))
      .finally(() => setLoading(false));
  }, [orgId]);

  const createProject = async () => {
    if (!form.name) return;
    setCreating(true);
    setError('');
    try {
      const r = await api.post(`/orgs/${orgId}/projects`, form);
      setShowModal(false);
      setForm({ name: '', description: '', basePrefix: '/api/v1' });
      navigate(`/org/${orgId}/project/${r.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return (
    <div className="p-8 space-y-4">
      <div className="h-8 w-64 bg-slate-800 rounded animate-pulse" />
      <div className="grid grid-cols-3 gap-4">
        {[1,2,3].map(i => <div key={i} className="h-48 bg-slate-800 rounded-xl animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="p-8">
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-white mb-4">Create Project</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Project Name</label>
                <input className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-violet-500" placeholder="User Service" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Description</label>
                <textarea className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 resize-none h-16 focus:outline-none focus:border-violet-500" placeholder="What does this project proxy?" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Base URL Prefix</label>
                <input className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 font-mono focus:outline-none focus:border-violet-500" placeholder="/api/v1" value={form.basePrefix} onChange={e => setForm(f => ({ ...f, basePrefix: e.target.value }))} />
              </div>
              {error && <p className="text-xs text-red-400">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button className="flex-1 py-2 text-sm text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors" onClick={() => { setShowModal(false); setError(''); }}>Cancel</button>
                <button className="flex-1 py-2 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors disabled:opacity-50" onClick={createProject} disabled={creating || !form.name}>{creating ? 'Creating...' : 'Create'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
            <Link to="/dashboard" className="hover:text-slate-300">Organizations</Link>
            <span>/</span>
            <span className="text-slate-300">{org?.name}</span>
          </div>
          <h1 className="text-2xl font-semibold text-white">{org?.name}</h1>
          {org?.description && <p className="text-slate-500 text-sm mt-1">{org.description}</p>}
        </div>
        <div className="flex gap-3">
          <Link to={`/org/${orgId}/settings`} className="px-4 py-2 text-sm text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors">Settings</Link>
          <button className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors" onClick={() => setShowModal(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M12 4.5v15m7.5-7.5h-15" /></svg>
            New Project
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4"><p className="text-xs text-slate-500 mb-1">Projects</p><p className="text-2xl font-semibold text-white">{projects.length}</p></div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4"><p className="text-xs text-slate-500 mb-1">Members</p><p className="text-2xl font-semibold text-white">{org?.members?.length || 0}</p></div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4"><p className="text-xs text-slate-500 mb-1">Total Routes</p><p className="text-2xl font-semibold text-white">{projects.reduce((a, p) => a + (p._count?.routes || 0), 0)}</p></div>
      </div>

      {projects.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center">
          <h3 className="text-slate-300 font-medium mb-2">No projects yet</h3>
          <p className="text-slate-500 text-sm mb-6">Create a project to start proxying traffic</p>
          <button className="px-6 py-2.5 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors" onClick={() => setShowModal(true)}>Create Project</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(proj => (
            <Link key={proj.id} to={`/org/${orgId}/project/${proj.id}`} className="bg-slate-900 border border-slate-800 hover:border-violet-600/40 rounded-xl p-6 transition-colors group block">
              <div className="flex items-start justify-between mb-4">
                <div className="w-9 h-9 bg-slate-800 rounded-lg flex items-center justify-center border border-slate-700">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5 text-slate-400"><path d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" /></svg>
                </div>
                <span className="text-xs font-mono text-slate-500">{proj.basePrefix}</span>
              </div>
              <h3 className="font-semibold text-slate-200 group-hover:text-white mb-1">{proj.name}</h3>
              {proj.description && <p className="text-sm text-slate-500 mb-3 line-clamp-2">{proj.description}</p>}
              <div className="flex items-center gap-4 text-xs text-slate-500 pt-4 border-t border-slate-800">
                <span>{proj._count?.routes || 0} routes</span>
                <span>{proj._count?.logs || 0} requests</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
