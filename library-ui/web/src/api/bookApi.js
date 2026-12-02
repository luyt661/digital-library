import apiClient from './apiClient';

export const getAdminBookDetails = async (id) => {
  const { data } = await apiClient.get(`/api/books/admin/${id}`);
  return data;
};

export const updateBook = async (id, payload) => {
  const { data } = await apiClient.put(`/api/books/${id}`, payload);
  return data;
};

export const exportCatalogData = async (searchData, exportType, format) => {
  const params = new URLSearchParams(searchData);
  params.append('exportType', exportType);
  params.append('format', format);
  const response = await apiClient.get(`/api/books/export?${params.toString()}`, {
    responseType: 'blob'
  });
  return response;
};

export const getCategories = async () => {
  const { data } = await apiClient.get('/api/categories');
  return data;
};

export const getCategoryStats = async () => {
  const { data } = await apiClient.get('/api/categories/stats');
  return data;
};

export const createCategory = async (payload) => {
  const { data } = await apiClient.post('/api/categories', payload);
  return data;
};

export const getAuthors = async () => {
  const { data } = await apiClient.get('/api/authors');
  return data;
};

export const createAuthor = async (payload) => {
  const { data } = await apiClient.post('/api/authors', payload);
  return data;
};

export const getPublishers = async () => {
  const { data } = await apiClient.get('/api/publishers');
  return data;
};

export const createPublisher = async (payload) => {
  const { data } = await apiClient.post('/api/publishers', payload);
  return data;
};

export const createBook = async (payload) => {
  const { data } = await apiClient.post('/api/books', payload);
  return data;
};

export const addBookCopies = async (isbn, copies) => {
  const { data } = await apiClient.post(`/api/books/${isbn}/copies`, copies);
  return data;
};

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await apiClient.post('/api/books/upload-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

export const updateBookCopy = async (copyId, payload) => {
  const { data } = await apiClient.put(`/api/books/copies/${copyId}`, payload);
  return data;
};

export const getAvailableBookCopies = async (bookId) => {
  const { data } = await apiClient.get(`/api/books/${bookId}/available-copies`);
  return data;
};
