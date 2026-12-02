import apiClient from './apiClient';

export const searchBooks = async (params) => {
    const { data } = await apiClient.get('/api/books/search', { params });
    return data;
};

export const getBookDetails = async (id) => {
    const { data } = await apiClient.get(`/api/books/${id}`);
    return data;
};

export const getCategories = async () => {
    const { data } = await apiClient.get('/api/categories');
    return data;
};

export const getAuthors = async () => {
    const { data } = await apiClient.get('/api/authors');
    return data;
};

export const getPublishers = async () => {
    const { data } = await apiClient.get('/api/publishers');
    return data;
};
