import api from './api';

export const photoService = {
  async uploadPhoto(formData, onUploadProgress) {
    const { data } = await api.post('/api/photos/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return data;
  },
  async getMyPhotos(params = {}) {
    const { data } = await api.get('/api/photos/my-photos', { params });
    return data;
  },
  async getPublicPortfolio(params = {}) {
    const { data } = await api.get('/api/photos/public', { params });
    return data;
  },
  async getPhotoById(id) {
    const { data } = await api.get(`/api/photos/${id}`);
    return data;
  },
  async updatePhoto(id, payload) {
    const { data } = await api.put(`/api/photos/${id}`, payload);
    return data;
  },
  async deletePhoto(id) {
    const { data } = await api.delete(`/api/photos/${id}`);
    return data;
  },
};
