import apiClient from './apiClient';

export const getAdminBorrowRequests = async (params) => {
    const response = await apiClient.get('/api/borrow-requests', { params });
    return response.data;
};

export const getBorrowRequestStatistics = async () => {
    const response = await apiClient.get('/api/borrow-requests/statistics');
    return response.data;
};

export const getAdminBorrowRequestDetails = async (id) => {
    const response = await apiClient.get(`/api/borrow-requests/${id}`);
    return response.data;
};

export const assignBookCopy = async (loanItemId, copyId) => {
    const response = await apiClient.post(`/api/borrow-requests/${loanItemId}/assign-copy`, { copyId });
    return response.data;
};

export const approveBorrowRequest = async (id) => {
    const response = await apiClient.post(`/api/borrow-requests/${id}/approve`);
    return response.data;
};

export const rejectBorrowRequest = async (id, reason) => {
    const response = await apiClient.post(`/api/borrow-requests/${id}/reject`, { reason });
    return response.data;
};

export const returnLoanItem = async (loanId, itemId) => {
    const response = await apiClient.patch(`/api/loans/${loanId}/items/${itemId}/return`);
    return response.data;
};

// Ready for Pickup APIs
export const getReadyForPickupSummary = async () => {
    const response = await apiClient.get('/api/loans/admin/ready-for-pickup/summary');
    return response.data;
};

export const getReadyForPickupList = async (params) => {
    const response = await apiClient.get('/api/loans/admin/ready-for-pickup', { params });
    return response.data;
};

export const getReadyForPickupDetail = async (id) => {
    const response = await apiClient.get(`/api/loans/admin/ready-for-pickup/${id}`);
    return response.data;
};

export const completePickup = async (id) => {
    const response = await apiClient.post(`/api/loans/admin/ready-for-pickup/${id}/complete`);
    return response.data;
};

export const exportReadyForPickup = async (params) => {
    const response = await apiClient.get('/api/loans/admin/ready-for-pickup/export', { 
        params,
        responseType: 'blob' 
    });
    return response.data;
};

export const removeReadyForPickupBook = async (loanId, itemId) => {
    const response = await apiClient.delete(`/api/loans/admin/ready-for-pickup/${loanId}/items/${itemId}`);
    return response.data;
};

export const changeReadyForPickupBarcode = async (loanId, itemId, barcode) => {
    const response = await apiClient.put(`/api/loans/admin/ready-for-pickup/${loanId}/items/${itemId}/barcode`, { barcode });
    return response.data;
};
