import api from './api';

export const categoryService = {
  async getCategories() {
    const { data } = await api.get('/api/categories');
    return data;
  },
};

export const serviceCatalogService = {
  async getServices() {
    const { data } = await api.get('/api/services');
    return data;
  },
};

export const contactService = {
  async submitMessage(payload) {
    const { data } = await api.post('/api/contact', payload);
    return data;
  },
};

export const dashboardService = {
  async getSummary() {
    const { data } = await api.get('/api/dashboard/summary');
    return data;
  },
};

export const adminService = {
  async getStats() {
    const { data } = await api.get('/api/admin/stats');
    return data;
  },
  async getUsers() {
    const { data } = await api.get('/api/admin/users');
    return data;
  },
  async updateUser(id, payload) {
    const { data } = await api.put(`/api/admin/users/${id}`, payload);
    return data;
  },
  async getPhotos() {
    const { data } = await api.get('/api/admin/photos');
    return data;
  },
  async deletePhoto(id) {
    const { data } = await api.delete(`/api/admin/photos/${id}`);
    return data;
  },
  async createCategory(payload) {
    const { data } = await api.post('/api/admin/categories', payload);
    return data;
  },
  async updateCategory(id, payload) {
    const { data } = await api.put(`/api/admin/categories/${id}`, payload);
    return data;
  },
  async deleteCategory(id) {
    const { data } = await api.delete(`/api/admin/categories/${id}`);
    return data;
  },
  async getBookings() {
    const { data } = await api.get('/api/admin/bookings');
    return data;
  },
  async getMessages() {
    const { data } = await api.get('/api/admin/messages');
    return data;
  },
  async updateMessageStatus(id, status) {
    const { data } = await api.put(`/api/admin/messages/${id}`, { status });
    return data;
  },
  async deleteMessage(id) {
    const { data } = await api.delete(`/api/admin/messages/${id}`);
    return data;
  },
  async getServices() {
    const { data } = await api.get('/api/admin/services');
    return data;
  },
  async updateService(id, payload) {
    const { data } = await api.put(`/api/admin/services/${id}`, payload);
    return data;
  },
};
