import apiClient from './apiClient';

export function register(data) {
  return apiClient.post('/api/auth/register', data);
}

export function login(data) {
  return apiClient.post('/api/auth/login', data);
}

export function loginWithGoogle(idToken) {
  return apiClient.post('/api/auth/google', { idToken });
}
