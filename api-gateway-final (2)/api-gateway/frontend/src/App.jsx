import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/index';
import AppShell from './components/layout/AppShell';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import OrgPage from './pages/OrgPage';
import OrgSettings from './pages/OrgSettings';
import ProjectOverview from './pages/ProjectOverview';
import RoutesPage from './pages/RoutesPage';
import AnalyticsPage from './pages/AnalyticsPage';
import LogsPage from './pages/LogsPage';
import ToastContainer from './components/ui/Toast';

function PrivateRoute({ children }) {
  const { accessToken } = useAuthStore();
  return accessToken ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<PrivateRoute><AppShell /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="org/:orgId" element={<OrgPage />} />
          <Route path="org/:orgId/settings" element={<OrgSettings />} />
          <Route path="org/:orgId/project/:pid" element={<ProjectOverview />} />
          <Route path="project/:id/routes" element={<RoutesPage />} />
          <Route path="project/:id/analytics" element={<AnalyticsPage />} />
          <Route path="project/:id/logs" element={<LogsPage />} />
        </Route>
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  );
}
