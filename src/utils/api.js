import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Auth APIs
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Request APIs
export const createRequest = (data) => API.post('/requests', data);
export const getMyRequests = () => API.get('/requests/my');
export const getAllRequests = (status) => API.get(`/requests${status ? `?status=${status}` : ''}`);
export const getRequestById = (id) => API.get(`/requests/${id}`);
export const reviewRequest = (id, data) => API.put(`/requests/${id}/review`, data);
export const getStats = () => API.get('/requests/stats/summary');

export default API;
