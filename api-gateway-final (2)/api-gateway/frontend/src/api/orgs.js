import api from './client';
export const listOrgs = () => api.get('/orgs').then(r => r.data);
export const createOrg = (data) => api.post('/orgs', data).then(r => r.data);
export const getOrg = (id) => api.get(`/orgs/${id}`).then(r => r.data);
export const updateOrg = (id, data) => api.put(`/orgs/${id}`, data).then(r => r.data);
export const deleteOrg = (id) => api.delete(`/orgs/${id}`).then(r => r.data);
export const inviteMember = (orgId, data) => api.post(`/orgs/${orgId}/members`, data).then(r => r.data);
export const removeMember = (orgId, memberId) => api.delete(`/orgs/${orgId}/members/${memberId}`).then(r => r.data);
