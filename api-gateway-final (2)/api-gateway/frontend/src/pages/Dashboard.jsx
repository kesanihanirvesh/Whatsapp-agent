import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import api from '../api/client';

export default function Dashboard() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const genSlug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  useEffect(() => {
    api.get('/orgs')
      .then(r => {
        // handle both array response and wrapped { orgs: [] } or { data: [] }
        const data = r.data;
        setOrgs(Array.isArray(data) ? data : (data.orgs || data.data || []));
      })
      .catch(() => setError('Failed to load organizations'))
      .finally(() => setLoading(false));
  }, []);

  const createOrg = async () => {
    if (!form.name || !form.slug) return;
    setCreating(true);
    try {
      const r = await api.post('/orgs', form);
      const newOrg = Array.isArray(r.data) ? r.data[0] : (r.data.org || r.data.data || r.data);
      setOrgs(p => [newOrg, ...p]);
      setShowModal(false);
      setForm({ name: '', slug: '', description: '' });
      navigate(`/org/${r.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create organization');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-8">
      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-white mb-4">Create Organization</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Name</label>
                <input
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-violet-500"
                  placeholder="Acme Corp"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: genSlug(e.target.value) }))}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Slug</label>
                <input
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 font-mono focus:outline-none focus:border-violet-500"
                  value={form.slug}
                  onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                />
                <p className="text-xs text-slate-500 mt-1">Lowercase, numbers, hyphens only</p>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Description (optional)</label>
                <textarea
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 resize-none h-16 focus:outline-none focus:border-violet-500"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>
              {error && <p className="text-xs text-red-400">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button
                  className="flex-1 py-2 text-sm text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
                  onClick={() => { setShowModal(false); setError(''); }}
                >Cancel</button>
                <button
                  className="flex-1 py-2 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors disabled:opacity-50"
                  onClick={createOrg}
                  disabled={creating || !form.name || !form.slug}
                >{creating ? 'Creating...' : 'Create'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-white">
            Welcome, <span className="text-violet-400">{user?.name || 'User'}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">Manage your API gateway organizations</p>
        </div>
        <div className="flex gap-3">
          <button
            className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors"
            onClick={() => setShowModal(true)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Organization
          </button>
          <button
            className="px-4 py-2 text-sm text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
            onClick={logout}
          >Sign out</button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-40 bg-slate-800 rounded-xl animate-pulse" />)}
        </div>
      ) : orgs.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center">
          <div className="w-16 h-16 bg-violet-600/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="w-8 h-8 text-violet-400">
              <path d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21" />
            </svg>
          </div>
          <h3 className="text-slate-300 font-medium mb-2">No organizations yet</h3>
          <p className="text-slate-500 text-sm mb-6">Create your first organization to get started</p>
          <button
            className="px-6 py-2.5 text-sm text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors"
            onClick={() => setShowModal(true)}
          >Create Organization</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {orgs.map(org => (
            <Link
              key={org.id}
              to={`/org/${org.id}`}
              className="bg-slate-900 border border-slate-800 hover:border-violet-600/40 rounded-xl p-6 transition-colors group block"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 bg-violet-600/20 rounded-lg flex items-center justify-center">
                  <span className="text-violet-300 font-semibold text-lg">{org.name[0]}</span>
                </div>
                <span className="text-xs text-slate-500 font-mono">{org.slug}</span>
              </div>
              <h3 className="font-semibold text-slate-200 group-hover:text-white mb-1">{org.name}</h3>
              {org.description && <p className="text-sm text-slate-500 mb-4 line-clamp-2">{org.description}</p>}
              <div className="flex items-center gap-4 text-xs text-slate-500 mt-3">
                <span>{org._count?.projects || 0} projects</span>
                <span>{org._count?.members || 0} members</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
