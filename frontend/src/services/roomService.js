import api from './api';

export const roomService = {
  getCategories: () => api.get('/rooms/categories').then((r) => r.data),
  getRooms: (params = {}) => api.get('/rooms', { params }).then((r) => r.data),
  getRoomById: (id) => api.get(`/rooms/${id}`).then((r) => r.data),
  checkAvailability: (id, params) =>
    api.get(`/rooms/${id}/availability`, { params }).then((r) => r.data),
  createRoom: (formData) =>
    api
      .post('/rooms', formData, {
        headers: { 'Content-Type': formData instanceof FormData ? 'multipart/form-data' : 'application/json' },
      })
      .then((r) => r.data),
  updateRoom: (id, formData) =>
    api
      .put(`/rooms/${id}`, formData, {
        headers: { 'Content-Type': formData instanceof FormData ? 'multipart/form-data' : 'application/json' },
      })
      .then((r) => r.data),
  deleteRoom: (id) => api.delete(`/rooms/${id}`).then((r) => r.data),
};
