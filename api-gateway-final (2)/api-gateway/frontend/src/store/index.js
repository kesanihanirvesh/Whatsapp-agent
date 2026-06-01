import { create } from 'zustand';
import axios from 'axios';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('gw_user') || 'null'),
  accessToken: localStorage.getItem('gw_accessToken'),
  refreshToken: localStorage.getItem('gw_refreshToken'),
  loading: false,

  login: async (email, password) => {
    const res = await axios.post('http://localhost:4000/auth/login', { email, password });
    const { user, accessToken, refreshToken } = res.data;
    localStorage.setItem('gw_user', JSON.stringify(user));
    localStorage.setItem('gw_accessToken', accessToken);
    localStorage.setItem('gw_refreshToken', refreshToken);
    set({ user, accessToken, refreshToken });
    return user;
  },

  register: async (name, email, password) => {
    const res = await axios.post('http://localhost:4000/auth/register', { name, email, password });
    const { user, accessToken, refreshToken } = res.data;
    localStorage.setItem('gw_user', JSON.stringify(user));
    localStorage.setItem('gw_accessToken', accessToken);
    localStorage.setItem('gw_refreshToken', refreshToken);
    set({ user, accessToken, refreshToken });
    return user;
  },

  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem('gw_accessToken', accessToken);
    localStorage.setItem('gw_refreshToken', refreshToken);
    set({ accessToken, refreshToken });
  },

  logout: () => {
    localStorage.removeItem('gw_user');
    localStorage.removeItem('gw_accessToken');
    localStorage.removeItem('gw_refreshToken');
    set({ user: null, accessToken: null, refreshToken: null });
    window.location.href = '/login';
  },
}));

export const useOrgStore = create((set) => ({
  orgs: [],
  currentOrg: null,
  setOrgs: (orgs) => set({ orgs }),
  setCurrentOrg: (org) => set({ currentOrg: org }),
}));
