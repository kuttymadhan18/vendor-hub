import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('dechta_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export const sendOTP       = (phone)        => api.post('/auth/send-otp', { phone });
export const loginAPI      = (phone, otp)   => api.post('/auth/login',    { phone, otp });
export const registerAPI   = (data)         => api.post('/auth/register',  data);

export const getProfile    = ()     => api.get('/vendors/me');
export const updateProfile = (data) => api.put('/vendors/me', data);

export const getProducts   = ()         => api.get('/products');
export const createProduct = (data)     => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const toggleActive  = (id)       => api.patch(`/products/${id}/toggle`);
export const boostProduct  = (id)       => api.patch(`/products/${id}/boost`);

export const getOrders         = ()           => api.get('/orders');
export const createOrder       = (data)       => api.post('/orders', data);
export const updateOrderStatus = (id, status) => api.patch(`/orders/${id}/status`, { status });

export const getInvoices    = ()     => api.get('/billing/invoices');
export const getInvoiceById = (id)   => api.get(`/billing/invoices/${id}`);
export const createInvoice  = (data) => api.post('/billing/invoices', data);
export const deleteInvoice  = (id)   => api.delete(`/billing/invoices/${id}`);

export const getSettlements   = ()       => api.get('/billing/settlements');
export const createSettlement = (amount) => api.post('/billing/settlements', { amount });

export const createTicket = (data) => api.post('/billing/tickets', data);

export default api;
