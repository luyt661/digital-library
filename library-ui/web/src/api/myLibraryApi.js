import apiClient from "./apiClient";

export const getMemberLibrarySummary = async () => {
    const response = await apiClient.get('/api/loans/member/active-loans/summary');
    return response.data.data;
};

export const getMemberActiveLoans = async (params) => {
    const response = await apiClient.get('/api/loans/member/active-loans', { params });
    return response.data.data;
};

export const getMemberReservations = async () => {
    const response = await apiClient.get('/api/loans/reservations');
    return response.data;
};

export const getMemberBorrowHistory = async (params) => {
    const response = await apiClient.get('/api/loans/member/history', { params });
    return response.data;
};

export const renewBorrowRequest = async (loanId) => {
    const response = await apiClient.post(`/api/loans/member/borrow-requests/${loanId}/renew`);
    return response.data;
};

export const cancelBorrowRequest = async (loanId) => {
    const response = await apiClient.post(`/api/loans/member/borrow-requests/${loanId}/cancel`);
    return response.data;
};

export const cancelReservation = async (reservationId) => {
    const response = await apiClient.delete(`/api/loans/reservations/${reservationId}`);
    return response.data;
};

export const createBorrowRequest = async (bookIds) => {
    const idempotencyKey = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
    const response = await apiClient.post('/api/loans/requests', { bookIds }, {
        headers: {
            'Idempotency-Key': idempotencyKey
        }
    });
    return response.data;
};

export const getLoansByMemberId = async (memberId) => {
    const response = await apiClient.get('/api/loans', { params: { memberId } });
    return response.data;
};

export const createReservation = async (bookId) => {
    const response = await apiClient.post('/api/loans/reservations', { bookId });
    return response.data;
};

export const getWishlist = async () => {
    const response = await apiClient.get('/api/members/me/wishlist');
    return response.data;
};

export const getWishlistStatus = async (bookId) => {
    const response = await apiClient.get(`/api/members/me/wishlist/${bookId}`);
    return response.data;
};

export const addToWishlistApi = async (bookId) => {
    const response = await apiClient.put(`/api/members/me/wishlist/${bookId}`);
    return response.data;
};

export const removeFromWishlistApi = async (bookId) => {
    const response = await apiClient.delete(`/api/members/me/wishlist/${bookId}`);
    return response.data;
};

export const createPayosPayment = async (data) => {
    const response = await apiClient.post('/api/fines/payos/pay', data);
    return response.data;
};

export const cancelPayosPayment = async (orderCode) => {
    const response = await apiClient.put(`/api/fines/payos/cancel/${orderCode}`);
    return response.data;
};

export const verifyPayosPayment = async (orderCode) => {
    const response = await apiClient.put(`/api/fines/payos/verify/${orderCode}`);
    return response.data;
};

export const getBookReviews = async (bookId, page = 0, size = 10) => {
    const response = await apiClient.get(`/api/members/reviews/books/${bookId}`, {
        params: { page, size }
    });
    return response.data;
};

export const saveBookReview = async (bookId, data) => {
    const response = await apiClient.post(`/api/members/reviews/books/${bookId}`, data);
    return response.data;
};
