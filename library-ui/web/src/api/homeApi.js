import apiClient from './apiClient';

export const getTrendingBooks = ({ days = 30, limit = 6 } = {}) =>
  apiClient.get('/api/loans/trending-books', {
    params: { days, limit },
  });

export const getMemberReadingStats = () => 
  apiClient.get('/api/loans/me/reading-stats');

export const getAdditionalReadingStats = () => 
  apiClient.get('/api/members/me/additional-stats');

export const trackUserActivity = () => 
  apiClient.post('/api/members/me/track-activity');
