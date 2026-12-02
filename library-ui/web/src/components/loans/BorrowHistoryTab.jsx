import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMemberBorrowHistory } from '../../api/myLibraryApi';
import BorrowHistoryFilters from './history/BorrowHistoryFilters';
import BorrowRequestCard from './history/BorrowRequestCard';
import Pagination from './history/Pagination';

export default function BorrowHistoryTab() {
    const [expandedRequestId, setExpandedRequestId] = useState(null);
    const [filters, setFilters] = useState({
        status: 'All Statuses',
        format: 'All Formats',
        period: 'All Time',
        page: 0,
        size: 10
    });

    const { data: historyData, isLoading, isError } = useQuery({
        queryKey: ['borrowHistory', filters],
        queryFn: () => getMemberBorrowHistory({
            page: filters.page,
            size: filters.size,
            status: filters.status !== 'All Statuses' ? filters.status : undefined,
            format: filters.format !== 'All Formats' ? filters.format : undefined,
            period: filters.period !== 'All Time' ? filters.period : undefined
        }),
        keepPreviousData: true
    });

    const toggleRequest = (id) => {
        if (expandedRequestId === id) {
            setExpandedRequestId(null);
        } else {
            setExpandedRequestId(id);
        }
    };

    if (isLoading && !historyData) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-24 bg-surface-container rounded-xl w-full"></div>
                <div className="h-40 bg-surface-container rounded-xl w-full"></div>
                <div className="h-40 bg-surface-container rounded-xl w-full"></div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-8 text-center bg-error-container/20 rounded-xl border border-error/20">
                <span className="material-symbols-outlined text-error text-4xl mb-2">error</span>
                <p className="text-error font-label-md">Failed to load borrow history. Please try again.</p>
            </div>
        );
    }

    const requests = historyData?.content || [];
    const totalPages = historyData?.totalPages || 0;
    const totalElements = historyData?.totalElements || 0;

    return (
        <div className="space-y-4 max-w-container-max mx-auto overflow-x-hidden font-body-md text-body-md text-[#191c1d]">
            <BorrowHistoryFilters filters={filters} setFilters={setFilters} />

            <section className="space-y-4">
                {requests.length === 0 ? (
                    <div className="p-12 text-center bg-surface-container-low rounded-xl">
                        <span className="material-symbols-outlined text-outline text-6xl mb-4">history</span>
                        <h3 className="font-headline-sm text-on-surface mb-2">No borrow history found</h3>
                        <p className="text-on-surface-variant font-body-md">Your past borrowing requests will appear here.</p>
                    </div>
                ) : (
                    requests.map(req => (
                        <BorrowRequestCard 
                            key={req.id} 
                            request={req} 
                            isExpanded={expandedRequestId === req.id} 
                            onToggle={() => toggleRequest(req.id)}
                        />
                    ))
                )}
            </section>

            {requests.length > 0 && (
                <Pagination 
                    page={filters.page} 
                    size={filters.size} 
                    totalPages={totalPages} 
                    totalElements={totalElements} 
                    setFilters={setFilters} 
                />
            )}
        </div>
    );
}
