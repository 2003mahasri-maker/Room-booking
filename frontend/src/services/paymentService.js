import api from './api';

export const paymentService = {
  createOrder: (bookingId) =>
    api.post('/bookings/payment/create-order', { bookingId }).then((r) => r.data),
  verifyPayment: (payload) =>
    api.post('/bookings/payment/verify', payload).then((r) => r.data),
};
