// src/api/client.js — Axios instance with auth interceptors
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
});

// Attach JWT to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('crm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('crm_token');
      localStorage.removeItem('crm_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login:    data => api.post('/auth/login', data),
  register: data => api.post('/auth/register', data),
  me:       ()   => api.get('/auth/me'),
};

export const leadsAPI = {
  list:       params => api.get('/leads', { params }),
  get:        id     => api.get(`/leads/${id}`),
  create:     data   => api.post('/leads', data),
  update:     (id, data) => api.put(`/leads/${id}`, data),
  delete:     id     => api.delete(`/leads/${id}`),
  exportCSV:  ()     => api.get('/leads/export/csv', { responseType: 'blob' }),
};

export const notesAPI = {
  create: data => api.post('/notes', data),
  delete: id   => api.delete(`/notes/${id}`),
};

export const tasksAPI = {
  list:     ()            => api.get('/tasks'),
  create:   data          => api.post('/tasks', data),
  complete: (id, done)    => api.patch(`/tasks/${id}/complete`, { completed: done }),
  delete:   id            => api.delete(`/tasks/${id}`),
};

export const analyticsAPI = {
  dashboard:  () => api.get('/analytics/dashboard'),
  activities: (limit) => api.get('/analytics/activities', { params: { limit } }),
};

export default api;
