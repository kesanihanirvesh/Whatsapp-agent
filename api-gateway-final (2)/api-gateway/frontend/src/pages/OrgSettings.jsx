import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getOrg, updateOrg, inviteMember, removeMember } from '../api/orgs';
import { toast } from '../store/toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { UserPlus, Trash2, Shield, Settings } from 'lucide-react';

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'DEVELOPER', label: 'Developer' },
  { value: 'VIEWER', label: 'Viewer' },
];

export default function OrgSettings() {
  const { orgId } = useParams();
  const [org, setOrg] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'DEVELOPER' });
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    getOrg(orgId).then(setOrg).catch(() => {});
  }, [orgId]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateOrg(orgId, { name: org.name, description: org.description });
      setOrg(updated);
      toast.success('Organization updated');
    } catch {
      toast.error('Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviting(true);
    try {
      const member = await inviteMember(orgId, inviteForm);
      setOrg({ ...org, members: [...org.members, member] });
      setShowInvite(false);
      setInviteForm({ email: '', role: 'DEVELOPER' });
      toast.success('Member invited');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to invite');
    } finally {
      setInviting(false);
    }
  };

  const handleRemove = async (memberId) => {
    if (!confirm('Remove this member?')) return;
    try {
      await removeMember(orgId, memberId);
      setOrg({ ...org, members: org.members.filter(m => m.id !== memberId) });
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to remove');
    }
  };

  if (!org) return <div className="p-8"><div className="h-8 w-48 bg-slate-800 rounded animate-pulse" /></div>;

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-indigo-400" /> Organization Settings
        </h1>
      </div>

      {/* General */}
      <div className="glass rounded-xl border border-slate-700/50 p-6 mb-6">
        <h2 className="font-display font-semibold text-slate-200 mb-4">General</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" value={org.name || ''} onChange={(e) => setOrg({ ...org, name: e.target.value })} required />
          <Input label="Description" value={org.description || ''} onChange={(e) => setOrg({ ...org, description: e.target.value })} />
          <Button type="submit" loading={saving}>Save Changes</Button>
        </form>
      </div>

      {/* Members */}
      <div className="glass rounded-xl border border-slate-700/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-slate-200 flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-400" /> Members ({org.members?.length || 0})
          </h2>
          <Button onClick={() => setShowInvite(true)} size="sm">
            <UserPlus className="w-3.5 h-3.5" /> Invite
          </Button>
        </div>
        <div className="space-y-2">
          {org.members?.map((m) => (
            <div key={m.id} className="flex items-center justify-between p-3 bg-slate-900/60 rounded-lg">
              <div>
                <p className="text-sm text-slate-200">{m.user?.name}</p>
                <p className="text-xs text-slate-500">{m.user?.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge label={m.role} variant="active" />
                {m.role !== 'OWNER' && (
                  <button onClick={() => handleRemove(m.id)} className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={showInvite} onClose={() => setShowInvite(false)} title="Invite Member">
        <form onSubmit={handleInvite} className="space-y-4">
          <Input label="Email" type="email" placeholder="colleague@company.com" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} required />
          <Select label="Role" value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })} options={ROLE_OPTIONS} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowInvite(false)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" loading={inviting} className="flex-1 justify-center">Send Invite</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
