import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('booknest_jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const catalogApi = {
  listBooks: (params = {}) => apiClient.get('/books', { params }).then((r) => r.data),
  getBook: (id) => apiClient.get(`/books/${id}`).then((r) => r.data),
  createBook: (payload) => apiClient.post('/books', payload).then((r) => r.data),
  updateBook: (id, payload) => apiClient.put(`/books/${id}`, payload).then((r) => r.data),
  deleteBook: (id) => apiClient.delete(`/books/${id}`).then((r) => r.data)
};

export const authApi = {
  demoLogin: (payload = {}) => apiClient.post('/auth/demo-login', payload).then((r) => r.data)
};

export const orderApi = {
  createOrder: (payload) => apiClient.post('/orders', payload).then((r) => r.data),
  listOrders: (params = {}) => apiClient.get('/orders', { params }).then((r) => r.data),
  getOrder: (id) => apiClient.get(`/orders/${id}`).then((r) => r.data),
  updateOrderStatus: (id, status) => apiClient.patch(`/orders/${id}/status`, { status }).then((r) => r.data),
  deleteOrder: (id) => apiClient.delete(`/orders/${id}`).then((r) => r.data)
};

export const paymentApi = {
  createPayment: (payload) => apiClient.post('/payments', payload).then((r) => r.data),
  listPayments: (params = {}) => apiClient.get('/payments', { params }).then((r) => r.data),
  getPayment: (id) => apiClient.get(`/payments/${id}`).then((r) => r.data),
  getPaymentsByOrder: (orderId) => apiClient.get(`/payments/order/${orderId}`).then((r) => r.data),
  updatePaymentStatus: (id, status, note) =>
    apiClient.put(`/payments/${id}/status`, { status, note }).then((r) => r.data)
};

export function extractErrorMessage(err) {
  return (
    err?.response?.data?.error?.message ||
    err?.response?.data?.message ||
    err?.message ||
    'Terjadi kesalahan saat menghubungi API Gateway.'
  );
}

export default apiClient;
