import api from './api';

export const bookingService = {
  async createBooking(payload) {
    const { data } = await api.post('/api/bookings', payload);
    return data;
  },
  async getMyBookings() {
    const { data } = await api.get('/api/bookings/my-bookings');
    return data;
  },
  async getBookingById(id) {
    const { data } = await api.get(`/api/bookings/${id}`);
    return data;
  },
  async updateBookingStatus(id, status) {
    const { data } = await api.put(`/api/bookings/${id}/status`, { status });
    return data;
  },
};
