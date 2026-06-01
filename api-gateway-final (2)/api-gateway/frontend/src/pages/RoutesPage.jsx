import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { listRoutes, createRoute, updateRoute, deleteRoute, testRoute } from '../api/routes';
import { toast } from '../store/toast';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import { Plus, Trash2, Edit, Play, ToggleLeft, ToggleRight, Activity } from 'lucide-react';

const METHODS = ['GET','POST','PUT','DELETE','PATCH','OPTIONS','HEAD'];
const HEALTH_COLORS = { HEALTHY: 'healthy', DEGRADED: 'degraded', DOWN: 'down', UNKNOWN: 'unknown' };

const defaultForm = {
  path: '/',
  method: 'GET',
  targetUrl: 'http://localhost:3001',
  authRequired: false,
  rateLimit: 100,
  cacheTtl: 0,
  timeout: 5000,
  enabled: true,
  priority: 0,
};

export default function RoutesPage() {
  const { id: projectId } = useParams();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editRoute, setEditRoute] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState({});

  useEffect(() => {
    listRoutes(projectId).then(data => { setRoutes(data); setLoading(false); }).catch(() => setLoading(false));
  }, [projectId]);

  const openCreate = () => { setForm(defaultForm); setEditRoute(null); setShowCreate(true); };
  const openEdit = (r) => {
    setForm({ path: r.path, method: r.method, targetUrl: r.targetUrl, authRequired: r.authRequired, rateLimit: r.rateLimit, cacheTtl: r.cacheTtl, timeout: r.timeout, enabled: r.enabled, priority: r.priority });
    setEditRoute(r);
    setShowCreate(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, rateLimit: +form.rateLimit, cacheTtl: +form.cacheTtl, timeout: +form.timeout, priority: +form.priority };
      if (editRoute) {
        const updated = await updateRoute(editRoute.id, payload);
        setRoutes(routes.map(r => r.id === updated.id ? { ...r, ...updated } : r));
        toast.success('Route updated');
      } else {
        const created = await createRoute(projectId, payload);
        setRoutes([...routes, created]);
        toast.success('Route created');
      }
      setShowCreate(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save route');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this route?')) return;
    try {
      await deleteRoute(id);
      setRoutes(routes.filter(r => r.id !== id));
      toast.success('Route deleted');
    } catch {
      toast.error('Failed to delete route');
    }
  };

  const handleToggle = async (r) => {
    try {
      const updated = await updateRoute(r.id, { enabled: !r.enabled });
      setRoutes(routes.map(x => x.id === r.id ? { ...x, enabled: updated.enabled } : x));
    } catch {
      toast.error('Failed to toggle route');
    }
  };

  const handleTest = async (r) => {
    setTesting(t => ({ ...t, [r.id]: true }));
    try {
      const result = await testRoute(r.id);
      setTestResults(tr => ({ ...tr, [r.id]: result }));
    } catch (err) {
      setTestResults(tr => ({ ...tr, [r.id]: { error: err.message } }));
    } finally {
      setTesting(t => ({ ...t, [r.id]: false }));
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Routes</h1>
          <p className="text-slate-400 text-sm mt-1">{routes.length} routes configured</p>
        </div>
        <Button onClick={openCreate}><Plus className="w-4 h-4" /> Add Route</Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-800 rounded-xl animate-pulse" />)}
        </div>
      ) : routes.length === 0 ? (
        <div className="glass rounded-xl border border-slate-700/50 border-dashed p-12 text-center">
          <Activity className="w-10 h-10 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-4">No routes configured</p>
          <Button onClick={openCreate} variant="secondary"><Plus className="w-4 h-4" /> Add first route</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {routes.map((r) => {
            const health = r.latestHealth?.status || 'UNKNOWN';
            const testResult = testResults[r.id];
            return (
              <div key={r.id} className={`glass rounded-xl border border-slate-700/50 p-4 transition-opacity ${!r.enabled ? 'opacity-60' : ''}`}>
                <div className="flex items-center gap-4 flex-wrap">
                  <Badge label={r.method} variant={r.method} />
                  <code className="text-sm text-slate-200 flex-1 min-w-0 truncate">{r.path}</code>
                  <span className="text-xs text-slate-500 truncate max-w-xs hidden md:block">{r.targetUrl}</span>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge label={health} variant={HEALTH_COLORS[health]} />
                    {r.authRequired && <Badge label="AUTH" variant="active" />}
                    {r.cacheTtl > 0 && <Badge label="CACHED" variant="active" />}
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleTest(r)} disabled={testing[r.id]} className="p-1.5 text-slate-400 hover:text-green-400 hover:bg-green-400/10 rounded-lg transition-colors" title="Test">
                      {testing[r.id] ? <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin inline-block" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => openEdit(r)} className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-colors"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleToggle(r)} className="p-1.5 text-slate-400 rounded-lg transition-colors">
                      {r.enabled ? <ToggleRight className="w-4 h-4 text-green-400" /> : <ToggleLeft className="w-4 h-4" />}
                    </button>
                    <button onClick={() => handleDelete(r.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <div className="flex gap-6 mt-3 text-xs text-slate-500 flex-wrap">
                  <span>Rate: {r.rateLimit}/min</span>
                  <span>Cache: {r.cacheTtl}s</span>
                  <span>Timeout: {r.timeout}ms</span>
                  <span>Priority: {r.priority}</span>
                </div>
                {testResult && (
                  <div className={`mt-3 p-3 rounded-lg text-xs font-mono border ${testResult.status >= 200 && testResult.status < 400 ? 'bg-green-950/40 border-green-500/20 text-green-300' : 'bg-red-950/40 border-red-500/20 text-red-300'}`}>
                    {testResult.error ? `Error: ${testResult.error}` : `${testResult.status} — ${testResult.latency}ms`}
                    {testResult.data && <pre className="mt-2 text-slate-400 overflow-auto max-h-24">{JSON.stringify(testResult.data, null, 2)}</pre>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title={editRoute ? 'Edit Route' : 'New Route'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Select label="Method" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} options={METHODS.map(m => ({ value: m, label: m }))} />
            <div className="col-span-2">
              <Input label="Path" placeholder="/users/:id" value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })} required />
            </div>
          </div>
          <Input label="Target URL" placeholder="http://user-service:3001" value={form.targetUrl} onChange={(e) => setForm({ ...form, targetUrl: e.target.value })} required />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Rate Limit /min" type="number" value={form.rateLimit} onChange={(e) => setForm({ ...form, rateLimit: e.target.value })} />
            <Input label="Cache TTL (s)" type="number" value={form.cacheTtl} onChange={(e) => setForm({ ...form, cacheTtl: e.target.value })} />
            <Input label="Timeout (ms)" type="number" value={form.timeout} onChange={(e) => setForm({ ...form, timeout: e.target.value })} />
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input type="checkbox" checked={form.authRequired} onChange={(e) => setForm({ ...form, authRequired: e.target.checked })} className="rounded border-slate-600 bg-slate-800 text-indigo-600 focus:ring-indigo-500" />
              Auth Required
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} className="rounded border-slate-600 bg-slate-800 text-indigo-600 focus:ring-indigo-500" />
              Enabled
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowCreate(false)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" loading={saving} className="flex-1 justify-center">{editRoute ? 'Save Changes' : 'Create Route'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
