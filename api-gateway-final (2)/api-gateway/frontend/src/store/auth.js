import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('gw_user') || 'null'),
  accessToken: localStorage.getItem('gw_accessToken'),
  refreshToken: localStorage.getItem('gw_refreshToken'),

  setAuth: (user, accessToken, refreshToken) => {
    localStorage.setItem('gw_user', JSON.stringify(user));
    localStorage.setItem('gw_accessToken', accessToken);
    localStorage.setItem('gw_refreshToken', refreshToken);
    set({ user, accessToken, refreshToken });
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
