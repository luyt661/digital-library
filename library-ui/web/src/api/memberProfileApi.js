import apiClient from './apiClient';

export const getMemberProfile = () => apiClient.get('/api/members/me');

export const updateMemberProfile = (profile) =>
  apiClient.patch('/api/members/me', profile);

export const uploadMemberAvatar = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return apiClient.post('/api/members/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const changePassword = (data) =>
  apiClient.put('/api/members/me/password', data);

export const getNotificationPreferences = (memberId) =>
  apiClient.get(`/api/members/${memberId}/preferences`);

export const updateNotificationPreferences = (memberId, preferences) =>
  apiClient.put(`/api/members/${memberId}/preferences`, preferences);

export const resolveAvatarUrl = (avatarUrl) => {
  if (!avatarUrl || /^https?:\/\//i.test(avatarUrl)) return avatarUrl;
  const baseUrl =
    import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8080';
  return `${baseUrl.replace(/\/$/, '')}/${avatarUrl.replace(/^\//, '')}`;
};
