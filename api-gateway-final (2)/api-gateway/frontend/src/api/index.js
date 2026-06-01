import api from './client';

const BASE = 'http://localhost:4000';

function url(path) { return `${BASE}${path}`; }

// Auth
export const authApi = {
  register: (data) => api.post(url('/auth/register'), data),
  login: (data) => api.post(url('/auth/login'), data),
  refresh: (refreshToken) => api.post(url('/auth/refresh'), { refreshToken }),
  logout: (refreshToken) => api.post(url('/auth/logout'), { refreshToken }),
  me: () => api.get(url('/auth/me')),
};

// Orgs
export const orgsApi = {
  list: () => api.get(url('/orgs')),
  get: (id) => api.get(url(`/orgs/${id}`)),
  create: (data) => api.post(url('/orgs'), data),
  update: (id, data) => api.put(url(`/orgs/${id}`), data),
  delete: (id) => api.delete(url(`/orgs/${id}`)),
  inviteMember: (orgId, data) => api.post(url(`/orgs/${orgId}/members`), data),
  removeMember: (orgId, memberId) => api.delete(url(`/orgs/${orgId}/members/${memberId}`)),
  listProjects: (orgId) => api.get(url(`/orgs/${orgId}/projects`)),
  createProject: (orgId, data) => api.post(url(`/orgs/${orgId}/projects`), data),
};

// Projects
export const projectsApi = {
  get: (id) => api.get(url(`/projects/${id}`)),
  update: (id, data) => api.put(url(`/projects/${id}`), data),
  delete: (id) => api.delete(url(`/projects/${id}`)),
  createApiKey: (id, data) => api.post(url(`/projects/${id}/api-keys`), data),
  deleteApiKey: (id, keyId) => api.delete(url(`/projects/${id}/api-keys/${keyId}`)),
  listRoutes: (id) => api.get(url(`/projects/${id}/routes`)),
  createRoute: (id, data) => api.post(url(`/projects/${id}/routes`), data),
  getLogs: (id, params) => api.get(url(`/projects/${id}/logs`), { params }),
};

// Routes
export const routesApi = {
  get: (id) => api.get(url(`/routes/${id}`)),
  update: (id, data) => api.put(url(`/routes/${id}`), data),
  delete: (id) => api.delete(url(`/routes/${id}`)),
  test: (id, data) => api.post(url(`/routes/${id}/test`), data),
  reorder: (routeIds) => api.post(url('/routes/reorder'), { routeIds }),
};

// Analytics
export const analyticsApi = {
  get: (projectId, period) => api.get(url(`/analytics/projects/${projectId}`), { params: { period } }),
};
