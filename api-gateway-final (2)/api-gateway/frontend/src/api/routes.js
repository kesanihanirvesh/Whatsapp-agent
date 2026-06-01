import api from './client';
export const listRoutes = (projectId) => api.get(`/projects/${projectId}/routes`).then(r => r.data);
export const createRoute = (projectId, data) => api.post(`/projects/${projectId}/routes`, data).then(r => r.data);
export const updateRoute = (id, data) => api.put(`/routes/${id}`, data).then(r => r.data);
export const deleteRoute = (id) => api.delete(`/routes/${id}`).then(r => r.data);
export const reorderRoutes = (projectId, order) => api.post(`/projects/${projectId}/routes/reorder`, { order }).then(r => r.data);
export const testRoute = (id) => api.post(`/routes/${id}/test`).then(r => r.data);
