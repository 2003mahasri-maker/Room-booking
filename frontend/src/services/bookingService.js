import api from './api';

export const bookingService = {
  calculatePrice: (payload) => api.post('/bookings/calculate-price', payload).then((r) => r.data),
  checkAvailability: (payload) => api.post('/bookings/check-availability', payload).then((r) => r.data),
  createBooking: (payload) => api.post('/bookings', payload).then((r) => r.data),
  getMyBookings: () => api.get('/bookings/my-bookings').then((r) => r.data),
  getMyPayments: () => api.get('/bookings/my-payments').then((r) => r.data),
  getBookingById: (id) => api.get(`/bookings/${id}`).then((r) => r.data),
  cancelBooking: (id, reason = '') =>
    api.put(`/bookings/${id}/cancel`, { reason }).then((r) => r.data),
};
