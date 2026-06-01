import { Link, useLocation, useParams } from 'react-router-dom';
import { LayoutDashboard, Route, BarChart3, FileText, Settings, ChevronRight, Zap } from 'lucide-react';
import { useAuthStore } from '../../store/auth';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
];

const projectNav = (orgId, pid) => [
  { to: `/org/${orgId}/project/${pid}`, icon: LayoutDashboard, label: 'Overview' },
  { to: `/project/${pid}/routes`, icon: Route, label: 'Routes' },
  { to: `/project/${pid}/analytics`, icon: BarChart3, label: 'Analytics' },
  { to: `/project/${pid}/logs`, icon: FileText, label: 'Logs' },
];

export default function Sidebar({ orgs = [], currentOrg, currentProject }) {
  const location = useLocation();
  const { logout } = useAuthStore();
  const { orgId, pid } = useParams();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-64 h-screen flex flex-col glass border-r border-slate-800 fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center glow-indigo">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-white text-lg tracking-tight">GatewayOS</span>
        </div>
      </div>

      {/* Org switcher */}
      {currentOrg && (
        <div className="px-3 py-3 border-b border-slate-800">
          <p className="text-xs text-slate-500 uppercase tracking-wider px-2 mb-1">Organization</p>
          <Link
            to={`/org/${currentOrg.id}`}
            className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-slate-800 transition-colors group"
          >
            <div className="w-6 h-6 rounded bg-indigo-600/30 flex items-center justify-center text-xs font-bold text-indigo-400">
              {currentOrg.name[0]}
            </div>
            <span className="text-sm text-slate-300 truncate flex-1">{currentOrg.name}</span>
            <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-slate-400" />
          </Link>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {!currentProject && navItems.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive(to) ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}

        {currentProject && orgId && (
          <>
            <p className="text-xs text-slate-500 uppercase tracking-wider px-2 mb-1 pt-2">Project</p>
            <p className="text-xs text-slate-300 px-3 py-1 truncate font-medium">{currentProject.name}</p>
            {projectNav(orgId, currentProject.id).map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive(to) ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
          </>
        )}

        {currentOrg && !currentProject && (
          <>
            <div className="pt-3 border-t border-slate-800 mt-3">
              <Link
                to={`/org/${currentOrg.id}/settings`}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive(`/org/${currentOrg.id}/settings`) ? 'bg-indigo-600/20 text-indigo-300' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
              >
                <Settings className="w-4 h-4" />
                Settings
              </Link>
            </div>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-slate-800">
        <button
          onClick={logout}
          className="w-full text-left px-3 py-2 text-xs text-slate-500 hover:text-slate-300 transition-colors rounded-lg hover:bg-slate-800"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
