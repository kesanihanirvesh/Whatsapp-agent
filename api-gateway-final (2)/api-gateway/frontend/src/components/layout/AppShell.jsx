import { Outlet, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import ToastContainer from '../ui/Toast';
import { listOrgs } from '../../api/orgs';
import { getProject } from '../../api/projects';

export default function AppShell() {
  const { orgId, pid } = useParams();
  const [orgs, setOrgs] = useState([]);
  const [currentOrg, setCurrentOrg] = useState(null);
  const [currentProject, setCurrentProject] = useState(null);

  useEffect(() => {
    listOrgs().then(setOrgs).catch(() => {});
  }, []);

  useEffect(() => {
    if (orgId && orgs.length > 0) {
      const found = orgs.find((o) => o.id === orgId);
      setCurrentOrg(found || null);
    } else {
      setCurrentOrg(null);
    }
  }, [orgId, orgs]);

  useEffect(() => {
    if (pid) {
      getProject(pid).then(setCurrentProject).catch(() => {});
    } else {
      setCurrentProject(null);
    }
  }, [pid]);

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar orgs={orgs} currentOrg={currentOrg} currentProject={currentProject} />
      <main className="flex-1 ml-64 min-h-screen">
        <Outlet context={{ orgs, setOrgs, currentOrg, currentProject, setCurrentProject }} />
      </main>
      <ToastContainer />
    </div>
  );
}
