import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/api/apiClient';

// Total Books
export const useTotalBooks = () => {
    return useQuery({
        queryKey: ['dashboard', 'total-books'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/books/stats/count?status=ACTIVE');
            return data;
        }
    });
};

// Registered Members
export const useRegisteredMembers = () => {
    return useQuery({
        queryKey: ['dashboard', 'registered-members'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/admin/members/count?role=MEMBER&status=ACTIVE');
            return data;
        }
    });
};

// Active Loans
export const useActiveLoans = () => {
    return useQuery({
        queryKey: ['dashboard', 'active-loans'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/loans/stats/active-count');
            return data;
        }
    });
};

// Returned Today
export const useReturnedToday = () => {
    return useQuery({
        queryKey: ['dashboard', 'returned-today'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/loans/stats/returned-today');
            return data;
        }
    });
};

// Overdue Loans Count
export const useOverdueLoansCount = () => {
    return useQuery({
        queryKey: ['dashboard', 'overdue-loans'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/loans/stats/overdue-count');
            return data;
        }
    });
};

// Pending Requests Count
export const usePendingRequestsCount = () => {
    return useQuery({
        queryKey: ['dashboard', 'pending-requests-count'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/loans/stats/pending-items-count');
            return data;
        }
    });
};

// Borrowing Trends
export const useBorrowingTrends = (range = '30d') => {
    return useQuery({
        queryKey: ['dashboard', 'borrowing-trends', range],
        queryFn: async () => {
            const { data } = await apiClient.get(`/api/loans/stats/borrowing-trend?range=${range}`);
            return data;
        }
    });
};

// Book Categories Stats
export const useBookCategoriesStats = () => {
    return useQuery({
        queryKey: ['dashboard', 'book-categories'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/categories/stats');
            return data;
        }
    });
};

// Most Borrowed Books
export const useMostBorrowedBooks = () => {
    return useQuery({
        queryKey: ['dashboard', 'most-borrowed-books'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/loans/most-borrowed?size=3');
            return data;
        }
    });
};

// Recently Added Books
export const useRecentlyAddedBooks = () => {
    return useQuery({
        queryKey: ['dashboard', 'recently-added-books'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/books?sort=createdAt,desc&size=3');
            return data;
        }
    });
};

// Borrow Requests List
export const useBorrowRequestsList = () => {
    return useQuery({
        queryKey: ['dashboard', 'borrow-requests-list'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/loans/requests?status=PENDING&size=3');
            return data;
        }
    });
};

// Nearing Due Date List
export const useNearingDueDateList = () => {
    return useQuery({
        queryKey: ['dashboard', 'nearing-due-date'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/loans/near-due?days=3');
            return data;
        }
    });
};

// System Health
export const useSystemHealth = () => {
    return useQuery({
        queryKey: ['dashboard', 'system-health'],
        queryFn: async () => {
            const { data } = await apiClient.get('/api/system/health');
            return data;
        },
        refetchInterval: 15000,
    });
};

// Approve Loan Request Mutation
export const useApproveLoan = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            const { data } = await apiClient.patch(`/api/loans/${id}/approve`);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['dashboard', 'borrow-requests-list'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard', 'pending-requests-count'] });
        }
    });
};

// Reject Loan Request Mutation
export const useRejectLoan = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, reason }) => {
            const { data } = await apiClient.patch(`/api/loans/${id}/reject`, { reason });
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['dashboard', 'borrow-requests-list'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard', 'pending-requests-count'] });
        }
    });
};
