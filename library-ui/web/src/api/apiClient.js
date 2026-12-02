import axios from 'axios';
import { getAccessToken, clearAuth } from '@/auth/authStorage';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    const isAuthEndpoint = url.includes('/api/auth/login')
      || url.includes('/api/auth/register')
      || url.includes('/api/auth/google');

    if (status === 401 && !isAuthEndpoint) {
      clearAuth();
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default apiClient;
