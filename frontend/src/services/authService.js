import api from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/api/auth/register', payload);
    return data;
  },
  async login(payload) {
    const { data } = await api.post('/api/auth/login', payload);
    return data;
  },
  async logout() {
    const { data } = await api.post('/api/auth/logout');
    return data;
  },
  async getMe() {
    const { data } = await api.get('/api/auth/me');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/api/auth/profile', payload);
    return data;
  },
  async changePassword(payload) {
    const { data } = await api.put('/api/auth/change-password', payload);
    return data;
  },
  async forgotPassword(payload) {
    const { data } = await api.post('/api/auth/forgot-password', payload);
    return data;
  },
  async resetPassword(payload) {
    const { data } = await api.post('/api/auth/reset-password', payload);
    return data;
  },
};
