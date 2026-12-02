import apiClient from "./apiClient";

export const getActiveLoansStats = async () => {
    const response = await apiClient.get('/api/loans/admin/active-loans/statistics');
    return response.data.data;
};

export const getActiveLoansList = async (params) => {
    const response = await apiClient.get('/api/loans/admin/active-loans', { params });
    return response.data.data;
};

export const getActiveLoanDetail = async (id) => {
    const response = await apiClient.get(`/api/loans/admin/active-loans/${id}`);
    return response.data.data;
};

export const exportActiveLoans = async (params) => {
    const response = await apiClient.get('/api/loans/admin/active-loans/export', {
        params,
        responseType: 'blob'
    });
    return response.data;
};

export const returnActiveLoan = async (id, data) => {
    const response = await apiClient.post(`/api/loans/admin/active-loans/${id}/return`, data);
    return response.data.data;
};
