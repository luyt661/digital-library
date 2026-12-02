import apiClient from "./apiClient";

export const getReturnedLoansList = async (params) => {
    const response = await apiClient.get('/api/loans/admin/returned-loans', { params });
    return response.data.data;
};

export const getReturnedLoanDetail = async (id) => {
    const response = await apiClient.get(`/api/loans/admin/returned-loans/${id}`);
    return response.data.data;
};
